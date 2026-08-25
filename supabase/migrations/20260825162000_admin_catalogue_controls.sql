-- Administrator commercial controls: preserve an immutable effective-price history
-- while allowing the server-side admin route to publish the next current price atomically.
create or replace function public.admin_replace_service_price(
  p_service_id uuid,
  p_price numeric,
  p_unit text
)
returns public.service_prices
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now timestamptz := timezone('utc', now());
  v_price public.service_prices%rowtype;
begin
  if p_price < 0 or p_price > 100000 then
    raise exception 'Price must be between 0 and 100000.' using errcode = '22023';
  end if;

  if char_length(btrim(p_unit)) not between 1 and 32 then
    raise exception 'Unit must contain between 1 and 32 characters.' using errcode = '22023';
  end if;

  -- Lock the service row so concurrent rate changes cannot create competing current prices.
  perform 1 from public.services where id = p_service_id and is_active for update;
  if not found then
    raise exception 'Active service was not found.' using errcode = 'P0002';
  end if;

  update public.service_prices
  set active_until = v_now,
      is_active = false
  where service_id = p_service_id
    and is_active
    and active_from <= v_now
    and (active_until is null or active_until >= v_now);

  insert into public.service_prices (service_id, price, unit, active_from, active_until, is_active)
  values (p_service_id, round(p_price, 2), btrim(p_unit), v_now, null, true)
  returning * into v_price;

  return v_price;
end;
$$;

revoke all on function public.admin_replace_service_price(uuid, numeric, text) from public, anon, authenticated;
grant execute on function public.admin_replace_service_price(uuid, numeric, text) to service_role;
