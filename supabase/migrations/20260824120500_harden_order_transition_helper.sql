create or replace function private.is_valid_order_transition(previous_status public.order_status, next_status public.order_status)
returns boolean
language sql
immutable
set search_path = pg_catalog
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
