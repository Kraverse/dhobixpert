-- Admin dashboard foundation.
-- Adds explicit payment-method state without changing existing payment status,
-- and introduces real support/announcement records for the operational console.

create type public.payment_method as enum ('cod', 'online', 'upi');

alter table public.orders
  add column payment_method public.payment_method not null default 'cod';

create index orders_payment_status_method_idx
  on public.orders(payment_status, payment_method, created_at desc);

create table public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  order_id uuid references public.orders(id) on delete set null,
  subject text not null check (char_length(subject) between 1 and 160),
  detail text not null check (char_length(detail) between 1 and 2000),
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high', 'urgent')),
  status text not null default 'open' check (status in ('open', 'pending_customer', 'resolved', 'closed')),
  assigned_to_profile_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  resolved_at timestamptz
);

create table public.support_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  author_profile_id uuid references public.profiles(id) on delete set null,
  body text not null check (char_length(body) between 1 and 4000),
  internal boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 140),
  body text not null check (char_length(body) between 1 and 2000),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  audience text not null default 'internal' check (audience in ('internal', 'customers')),
  publish_at timestamptz,
  created_by_profile_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index support_tickets_status_priority_idx
  on public.support_tickets(status, priority, created_at desc);
create index support_tickets_user_created_idx
  on public.support_tickets(user_id, created_at desc);
create index support_messages_ticket_created_idx
  on public.support_messages(ticket_id, created_at asc);
create index announcements_status_audience_publish_idx
  on public.announcements(status, audience, publish_at desc);

create trigger support_tickets_set_updated_at before update on public.support_tickets
for each row execute function public.set_updated_at();
create trigger announcements_set_updated_at before update on public.announcements
for each row execute function public.set_updated_at();

alter table public.support_tickets enable row level security;
alter table public.support_messages enable row level security;
alter table public.announcements enable row level security;

create policy support_tickets_customer_read_own on public.support_tickets
for select to authenticated using ((select auth.uid()) = user_id or private.is_admin());
create policy support_tickets_customer_create on public.support_tickets
for insert to authenticated with check ((select auth.uid()) = user_id);
create policy support_tickets_admin_all on public.support_tickets
for all to authenticated using (private.is_admin()) with check (private.is_admin());

create policy support_messages_customer_read_own on public.support_messages
for select to authenticated using (
  exists (
    select 1 from public.support_tickets
    where support_tickets.id = support_messages.ticket_id
      and (support_tickets.user_id = (select auth.uid()) or private.is_admin())
  )
  and (internal = false or private.is_admin())
);
create policy support_messages_customer_create on public.support_messages
for insert to authenticated with check (
  (select auth.uid()) = author_profile_id
  and internal = false
  and exists (
    select 1 from public.support_tickets
    where support_tickets.id = support_messages.ticket_id
      and support_tickets.user_id = (select auth.uid())
  )
);
create policy support_messages_admin_all on public.support_messages
for all to authenticated using (private.is_admin()) with check (private.is_admin());

create policy announcements_public_read_published on public.announcements
for select to anon, authenticated using (
  status = 'published'
  and audience = 'customers'
  and (publish_at is null or publish_at <= timezone('utc', now()))
);
create policy announcements_admin_all on public.announcements
for all to authenticated using (private.is_admin()) with check (private.is_admin());

grant select, insert on public.support_tickets to authenticated;
grant select, insert on public.support_messages to authenticated;
grant select on public.announcements to anon, authenticated;
grant insert, update, delete on public.announcements to authenticated;

-- Recreate the server-authoritative creation boundary with explicit payment method.
create or replace function public.create_order_from_quote(
  p_user_id uuid,
  p_address_id uuid,
  p_pickup_slot_id uuid,
  p_delivery_slot_id uuid,
  p_items jsonb,
  p_special_instructions text default null,
  p_payment_method public.payment_method default 'cod'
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
  if auth.role() <> 'service_role' then raise exception 'Server-side order creation only'; end if;
  if p_payment_method in ('online', 'upi') then
    raise exception 'Online and UPI payments are not active yet';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 24 then raise exception 'Select between 1 and 24 service items'; end if;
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
  v_reference := private.new_order_reference();
  insert into public.orders (order_reference, user_id, address_id, service_area_id, pickup_slot_id, delivery_slot_id, pickup_address_snapshot, special_instructions, payment_method, subtotal, delivery_fee, total_amount)
  values (v_reference, p_user_id, v_address.id, v_area.id, v_pickup.id, v_delivery.id, jsonb_build_object('label',v_address.label,'full_name',v_address.full_name,'phone',v_address.phone,'address_line',v_address.address_line,'apartment',v_address.apartment,'landmark',v_address.landmark,'city',v_address.city,'state',v_address.state,'postal_code',v_address.postal_code), nullif(trim(coalesce(p_special_instructions,'')), ''), p_payment_method, v_subtotal, v_area.delivery_fee, v_subtotal + v_area.delivery_fee)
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
  insert into public.order_status_history (order_id, previous_status, next_status, changed_by_profile_id, note) values (v_order_id, null, 'pending', p_user_id, 'Order created; payment remains pending until verified.');
  return query select v_order_id, v_reference, v_subtotal, v_area.delivery_fee, v_subtotal + v_area.delivery_fee, 'pending'::public.order_status;
end;
$$;

revoke all on function public.create_order_from_quote(uuid, uuid, uuid, uuid, jsonb, text) from public, anon, authenticated;
revoke all on function public.create_order_from_quote(uuid, uuid, uuid, uuid, jsonb, text, public.payment_method) from public, anon, authenticated;
grant execute on function public.create_order_from_quote(uuid, uuid, uuid, uuid, jsonb, text, public.payment_method) to service_role;

-- Avoid a PostgREST overload ambiguity once the payment-method-aware function
-- becomes the sole server-side order-creation boundary.
drop function if exists public.create_order_from_quote(uuid, uuid, uuid, uuid, jsonb, text);
