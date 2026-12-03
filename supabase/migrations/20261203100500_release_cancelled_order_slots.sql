-- Release reserved pickup/delivery capacity exactly once when an order is cancelled.
-- The trigger covers customer and administrator cancellation paths.
create or replace function private.release_cancelled_order_slots()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.status is distinct from 'cancelled' and new.status = 'cancelled' then
    update public.time_slots
    set booked_count = greatest(booked_count - 1, 0)
    where id in (old.pickup_slot_id, old.delivery_slot_id);
  end if;
  return new;
end;
$$;

revoke all on function private.release_cancelled_order_slots() from public, anon, authenticated;

drop trigger if exists orders_release_cancelled_slots on public.orders;
create trigger orders_release_cancelled_slots
after update of status on public.orders
for each row
when (old.status is distinct from new.status and new.status = 'cancelled')
execute function private.release_cancelled_order_slots();
