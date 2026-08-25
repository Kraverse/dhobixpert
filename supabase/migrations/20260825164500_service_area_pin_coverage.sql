-- Service-area coverage is defined by explicitly approved postal codes, not optional free-text city labels.
-- This allows every Ambernath East 421501 address to book even if a customer previously saved a city such as Thane.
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
  select * into v_area from public.service_areas where active and v_address.postal_code = any(postal_codes) order by created_at asc limit 1;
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
