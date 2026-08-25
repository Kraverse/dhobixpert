-- Phase 5: secure order lifecycle. Customer clients may only read their own
-- orders; creation, pricing, capacity, and state transitions run server-side.

create type public.slot_kind as enum ('pickup', 'delivery');
create type public.order_status as enum ('pending', 'confirmed', 'pickup_scheduled', 'picked_up', 'processing', 'ready_for_delivery', 'out_for_delivery', 'delivered', 'cancelled');
create type public.payment_status as enum ('pending', 'not_required', 'paid', 'failed', 'refunded');

create table public.time_slots (
  id uuid primary key default gen_random_uuid(),
  service_area_id uuid not null references public.service_areas(id) on delete restrict,
  kind public.slot_kind not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  capacity integer not null check (capacity > 0),
  booked_count integer not null default 0 check (booked_count >= 0 and booked_count <= capacity),
  active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  constraint time_slots_valid_window check (ends_at > starts_at),
  constraint time_slots_area_kind_start_unique unique (service_area_id, kind, starts_at)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_reference text not null unique,
  user_id uuid not null references public.profiles(id) on delete restrict,
  address_id uuid references public.addresses(id) on delete set null,
  service_area_id uuid not null references public.service_areas(id) on delete restrict,
  pickup_slot_id uuid not null references public.time_slots(id) on delete restrict,
  delivery_slot_id uuid not null references public.time_slots(id) on delete restrict,
  pickup_address_snapshot jsonb not null,
  special_instructions text,
  status public.order_status not null default 'pending',
  payment_status public.payment_status not null default 'pending',
  subtotal numeric(12,2) not null check (subtotal >= 0),
  delivery_fee numeric(12,2) not null check (delivery_fee >= 0),
  total_amount numeric(12,2) not null check (total_amount >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint orders_pickup_delivery_slots_different check (pickup_slot_id <> delivery_slot_id),
  constraint orders_total_consistent check (total_amount = subtotal + delivery_fee)
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  service_id uuid references public.services(id) on delete restrict,
  service_name_snapshot text not null,
  pricing_type_snapshot public.service_pricing_type not null,
  unit_snapshot text not null,
  quantity numeric(12,3) not null check (quantity > 0),
  unit_price_snapshot numeric(12,2) not null check (unit_price_snapshot >= 0),
  line_total numeric(12,2) not null check (line_total >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  constraint order_items_total_consistent check (line_total = round(quantity * unit_price_snapshot, 2))
);

create table public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  previous_status public.order_status,
  next_status public.order_status not null,
  changed_by_profile_id uuid references public.profiles(id) on delete set null,
  note text,
  created_at timestamptz not null default timezone('utc', now())
);

create index time_slots_available_lookup_idx on public.time_slots(service_area_id, kind, active, starts_at) where active;
create index orders_user_created_idx on public.orders(user_id, created_at desc);
create index orders_reference_idx on public.orders(order_reference);
create index orders_status_created_idx on public.orders(status, created_at desc);
create index order_items_order_idx on public.order_items(order_id);
create index order_status_history_order_idx on public.order_status_history(order_id, created_at asc);

create trigger orders_set_updated_at before update on public.orders
for each row execute function public.set_updated_at();

create or replace function private.new_order_reference()
returns text
language sql
volatile
set search_path = public
as $$
  select 'DE-' || to_char(timezone('utc', now()), 'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 7));
$$;

create or replace function private.is_valid_order_transition(previous_status public.order_status, next_status public.order_status)
returns boolean
language sql
immutable
as $$
  select case previous_status
    when 'pending' then next_status in ('confirmed', 'cancelled')
    when 'confirmed' then next_status in ('pickup_scheduled', 'cancelled')
    when 'pickup_scheduled' then next_status in ('picked_up', 'cancelled')
    when 'picked_up' then next_status = 'processing'
    when 'processing' then next_status = 'ready_for_delivery'
    when 'ready_for_delivery' then next_status = 'out_for_delivery'
    when 'out_for_delivery' then next_status = 'delivered'
    else false
  end;
$$;

create or replace function public.guard_order_status_transition()
returns trigger
language plpgsql
security definer
set search_path = public, private
as $$
begin
  if new.status is distinct from old.status and not private.is_valid_order_transition(old.status, new.status) then
    raise exception 'Invalid order status transition from % to %', old.status, new.status;
  end if;
  return new;
end;
$$;

create trigger orders_guard_status_before_update before update of status on public.orders
for each row execute function public.guard_order_status_transition();

alter table public.time_slots enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;

create policy time_slots_public_read_active on public.time_slots
for select to anon, authenticated using (active and starts_at > timezone('utc', now()) and booked_count < capacity);

create policy time_slots_admin_read_all on public.time_slots
for select to authenticated using (private.is_admin());

create policy time_slots_admin_write on public.time_slots
for all to authenticated using (private.is_admin()) with check (private.is_admin());

create policy orders_customer_read_own on public.orders
for select to authenticated using ((select auth.uid()) = user_id or private.is_admin());

create policy order_items_customer_read_own on public.order_items
for select to authenticated using (exists (select 1 from public.orders where orders.id = order_items.order_id and (orders.user_id = (select auth.uid()) or private.is_admin())));

create policy order_history_customer_read_own on public.order_status_history
for select to authenticated using (exists (select 1 from public.orders where orders.id = order_status_history.order_id and (orders.user_id = (select auth.uid()) or private.is_admin())));

create or replace function public.create_order_from_quote(
  p_user_id uuid,
  p_address_id uuid,
  p_pickup_slot_id uuid,
  p_delivery_slot_id uuid,
  p_items jsonb,
  p_special_instructions text default null
)
returns table(order_id uuid, order_reference text, subtotal numeric, delivery_fee numeric, total_amount numeric, status public.order_status)
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_address public.addresses%rowtype;
  v_area public.service_areas%rowtype;
  v_pickup public.time_slots%rowtype;
  v_delivery public.time_slots%rowtype;
  v_order_id uuid;
  v_reference text;
  v_subtotal numeric(12,2) := 0;
  v_item jsonb;
  v_service_id uuid;
  v_quantity numeric(12,3);
  v_service public.services%rowtype;
  v_price public.service_prices%rowtype;
  v_line_total numeric(12,2);
begin
  if auth.role() <> 'service_role' then
    raise exception 'Server-side order creation only';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 24 then
    raise exception 'Select between 1 and 24 service items';
  end if;
  select * into v_address from public.addresses where id = p_address_id and user_id = p_user_id;
  if not found then raise exception 'Selected address is unavailable'; end if;
  select * into v_area from public.service_areas where active and city ilike v_address.city and state ilike v_address.state and v_address.postal_code = any(postal_codes) limit 1;
  if not found then raise exception 'This address is outside the current service area'; end if;
  select * into v_pickup from public.time_slots where id = p_pickup_slot_id and service_area_id = v_area.id and kind = 'pickup' and active and starts_at > timezone('utc', now()) for update;
  if not found or v_pickup.booked_count >= v_pickup.capacity then raise exception 'Pickup slot is no longer available'; end if;
  select * into v_delivery from public.time_slots where id = p_delivery_slot_id and service_area_id = v_area.id and kind = 'delivery' and active and starts_at > v_pickup.ends_at for update;
  if not found or v_delivery.booked_count >= v_delivery.capacity then raise exception 'Delivery slot is no longer available'; end if;
  foreach v_item in array array(select value from jsonb_array_elements(p_items)) loop
    v_service_id := nullif(v_item ->> 'service_id', '')::uuid;
    v_quantity := nullif(v_item ->> 'quantity', '')::numeric;
    if v_service_id is null or v_quantity is null or v_quantity <= 0 or v_quantity > 1000 then raise exception 'Invalid service item'; end if;
    select * into v_service from public.services where id = v_service_id and is_active;
    if not found then raise exception 'A selected service is no longer available'; end if;
    select * into v_price from public.service_prices where service_id = v_service.id and is_active and active_from <= timezone('utc', now()) and (active_until is null or active_until >= timezone('utc', now())) order by active_from desc limit 1;
    if not found then raise exception 'A selected service has no active price'; end if;
    v_line_total := round(v_quantity * v_price.price, 2);
    v_subtotal := v_subtotal + v_line_total;
  end loop;
  if v_subtotal < v_area.minimum_order then raise exception 'Order does not meet the service-area minimum'; end if;
  v_reference := private.new_order_reference();
  insert into public.orders (order_reference, user_id, address_id, service_area_id, pickup_slot_id, delivery_slot_id, pickup_address_snapshot, special_instructions, subtotal, delivery_fee, total_amount)
  values (v_reference, p_user_id, v_address.id, v_area.id, v_pickup.id, v_delivery.id, jsonb_build_object('label',v_address.label,'full_name',v_address.full_name,'phone',v_address.phone,'address_line',v_address.address_line,'apartment',v_address.apartment,'landmark',v_address.landmark,'city',v_address.city,'state',v_address.state,'postal_code',v_address.postal_code), nullif(trim(coalesce(p_special_instructions,'')), ''), v_subtotal, v_area.delivery_fee, v_subtotal + v_area.delivery_fee)
  returning id into v_order_id;
  foreach v_item in array array(select value from jsonb_array_elements(p_items)) loop
    v_service_id := (v_item ->> 'service_id')::uuid;
    v_quantity := (v_item ->> 'quantity')::numeric;
    select * into v_service from public.services where id = v_service_id;
    select * into v_price from public.service_prices where service_id = v_service.id and is_active and active_from <= timezone('utc', now()) and (active_until is null or active_until >= timezone('utc', now())) order by active_from desc limit 1;
    v_line_total := round(v_quantity * v_price.price, 2);
    insert into public.order_items (order_id, service_id, service_name_snapshot, pricing_type_snapshot, unit_snapshot, quantity, unit_price_snapshot, line_total)
    values (v_order_id, v_service.id, v_service.name, v_service.pricing_type, v_price.unit, v_quantity, v_price.price, v_line_total);
  end loop;
  update public.time_slots set booked_count = booked_count + 1 where id in (v_pickup.id, v_delivery.id);
  insert into public.order_status_history (order_id, previous_status, next_status, changed_by_profile_id, note) values (v_order_id, null, 'pending', p_user_id, 'Order created; payment is intentionally pending.');
  return query select v_order_id, v_reference, v_subtotal, v_area.delivery_fee, v_subtotal + v_area.delivery_fee, 'pending'::public.order_status;
end;
$$;

create or replace function public.transition_order_status(
  p_order_id uuid,
  p_next_status public.order_status,
  p_actor_id uuid,
  p_note text default null
)
returns public.orders
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_order public.orders%rowtype;
  v_role public.app_role;
begin
  if auth.role() <> 'service_role' then raise exception 'Server-side order transition only'; end if;
  select role into v_role from public.profiles where id = p_actor_id;
  if v_role not in ('admin', 'delivery_partner') then raise exception 'Operational role required'; end if;
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then raise exception 'Order not found'; end if;
  if not private.is_valid_order_transition(v_order.status, p_next_status) then raise exception 'Invalid order status transition'; end if;
  update public.orders set status = p_next_status where id = p_order_id returning * into v_order;
  insert into public.order_status_history (order_id, previous_status, next_status, changed_by_profile_id, note) values (p_order_id, v_order.status::public.order_status, p_next_status, p_actor_id, nullif(trim(coalesce(p_note,'')), ''));
  return v_order;
end;
$$;

-- `transition_order_status` captures the old state before update through this
-- small correction trigger: its history record must contain the predecessor.
create or replace function public.transition_order_status(
  p_order_id uuid,
  p_next_status public.order_status,
  p_actor_id uuid,
  p_note text default null
)
returns public.orders
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_order public.orders%rowtype;
  v_previous public.order_status;
  v_role public.app_role;
begin
  if auth.role() <> 'service_role' then raise exception 'Server-side order transition only'; end if;
  select role into v_role from public.profiles where id = p_actor_id;
  if v_role not in ('admin', 'delivery_partner') then raise exception 'Operational role required'; end if;
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then raise exception 'Order not found'; end if;
  v_previous := v_order.status;
  if not private.is_valid_order_transition(v_previous, p_next_status) then raise exception 'Invalid order status transition'; end if;
  update public.orders set status = p_next_status where id = p_order_id returning * into v_order;
  insert into public.order_status_history (order_id, previous_status, next_status, changed_by_profile_id, note) values (p_order_id, v_previous, p_next_status, p_actor_id, nullif(trim(coalesce(p_note,'')), ''));
  return v_order;
end;
$$;

revoke all on function public.create_order_from_quote(uuid, uuid, uuid, uuid, jsonb, text) from public, anon, authenticated;
grant execute on function public.create_order_from_quote(uuid, uuid, uuid, uuid, jsonb, text) to service_role;
revoke all on function public.transition_order_status(uuid, public.order_status, uuid, text) from public, anon, authenticated;
grant execute on function public.transition_order_status(uuid, public.order_status, uuid, text) to service_role;
revoke all on function public.guard_order_status_transition() from public, anon, authenticated;
