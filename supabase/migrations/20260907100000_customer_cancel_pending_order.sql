-- Allow an authenticated customer to cancel only their own pending order.
-- The existing order status trigger and notification trigger remain authoritative.
create or replace function public.cancel_order_for_customer(p_order_reference text)
returns public.orders
language plpgsql
security definer
set search_path = public, private
as $$
declare
  v_order public.orders%rowtype;
  v_previous public.order_status;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select * into v_order
  from public.orders
  where order_reference = upper(trim(p_order_reference))
    and user_id = auth.uid()
  for update;

  if not found then
    raise exception 'Order not found in your account';
  end if;

  v_previous := v_order.status;
  if v_previous <> 'pending' then
    raise exception 'Only pending orders can be cancelled';
  end if;

  update public.orders
  set status = 'cancelled'
  where id = v_order.id
  returning * into v_order;

  insert into public.order_status_history (order_id, previous_status, next_status, changed_by_profile_id, note)
  values (v_order.id, v_previous, 'cancelled', auth.uid(), 'Cancelled by customer before operational confirmation.');

  return v_order;
end;
$$;

revoke all on function public.cancel_order_for_customer(text) from public, anon;
grant execute on function public.cancel_order_for_customer(text) to authenticated;
revoke execute on function public.cancel_order_for_customer(text) from service_role;
