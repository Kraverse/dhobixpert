-- Phase 6: customer engagement. Payments remain explicitly deferred; this adds
-- private notices, an admin-only operations inbox, and delivered-order reviews.

create type public.notification_kind as enum ('order_created', 'order_status', 'payment_pending', 'review_submitted', 'review_moderated');
create type public.review_status as enum ('pending', 'approved', 'rejected');

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  order_id uuid references public.orders(id) on delete cascade,
  kind public.notification_kind not null,
  title text not null check (char_length(title) between 1 and 140),
  message text not null check (char_length(message) between 1 and 600),
  read_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete restrict,
  rating smallint not null check (rating between 1 and 5),
  title text not null check (char_length(title) between 3 and 100),
  body text not null check (char_length(body) between 10 and 1000),
  status public.review_status not null default 'pending',
  moderated_by_profile_id uuid references public.profiles(id) on delete set null,
  moderated_at timestamptz,
  moderation_note text check (moderation_note is null or char_length(moderation_note) <= 600),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.operational_alerts (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('new_order', 'order_status', 'review_submitted')),
  order_id uuid references public.orders(id) on delete cascade,
  review_id uuid references public.reviews(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 140),
  detail text not null check (char_length(detail) between 1 and 600),
  resolved_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  constraint operational_alert_reference check (order_id is not null or review_id is not null)
);

create index notifications_user_unread_idx on public.notifications(user_id, created_at desc) where read_at is null;
create index notifications_user_created_idx on public.notifications(user_id, created_at desc);
create index reviews_status_created_idx on public.reviews(status, created_at desc);
create index reviews_user_created_idx on public.reviews(user_id, created_at desc);
create index operational_alerts_open_idx on public.operational_alerts(created_at desc) where resolved_at is null;

create trigger reviews_set_updated_at before update on public.reviews
for each row execute function public.set_updated_at();

alter table public.notifications enable row level security;
alter table public.reviews enable row level security;
alter table public.operational_alerts enable row level security;

-- Customers can read only notices generated for their own account. Notice
-- acknowledgement is performed by a server endpoint that updates only read_at.
create policy notifications_customer_read_own on public.notifications
for select to authenticated using ((select auth.uid()) = user_id or private.is_admin());

-- Reviews remain private until an administrator approves them. The public view
-- below deliberately omits user/order identifiers so public display cannot leak
-- customer or operational data.
create policy reviews_customer_or_admin_read on public.reviews
for select to authenticated using ((select auth.uid()) = user_id or private.is_admin());

create policy reviews_customer_submit_delivered_order on public.reviews
for insert to authenticated with check (
  (select auth.uid()) = user_id
  and status = 'pending'
  and moderated_by_profile_id is null
  and moderated_at is null
  and moderation_note is null
  and exists (
    select 1 from public.orders
    where orders.id = order_id
      and orders.user_id = (select auth.uid())
      and orders.status = 'delivered'
  )
);

create policy reviews_admin_moderate on public.reviews
for update to authenticated using (private.is_admin()) with check (private.is_admin());

create policy operational_alerts_admin_read on public.operational_alerts
for select to authenticated using (private.is_admin());

create policy operational_alerts_admin_resolve on public.operational_alerts
for update to authenticated using (private.is_admin()) with check (private.is_admin());

revoke all on table public.notifications from anon;
revoke all on table public.reviews from anon;
revoke all on table public.operational_alerts from anon;
revoke all on table public.notifications from authenticated;
revoke all on table public.reviews from authenticated;
revoke all on table public.operational_alerts from authenticated;
grant select on table public.notifications to authenticated;
grant select, insert, update on table public.reviews to authenticated;
grant select, update on table public.operational_alerts to authenticated;

create view public.approved_reviews as
select id, rating, title, body, created_at
from public.reviews
where status = 'approved';

revoke all on public.approved_reviews from anon, authenticated;
grant select on public.approved_reviews to anon, authenticated;

create or replace function private.enqueue_order_created_notification()
returns trigger
language plpgsql
security definer
set search_path = public, private
as $$
begin
  insert into public.notifications (user_id, order_id, kind, title, message)
  values (new.user_id, new.id, 'order_created', 'Pickup reserved', 'Your order ' || new.order_reference || ' is scheduled. Payment remains pending until online payments are activated.');
  insert into public.operational_alerts (category, order_id, title, detail)
  values ('new_order', new.id, 'New pickup reservation', 'Order ' || new.order_reference || ' was created and awaits operational review.');
  return new;
end;
$$;

create trigger orders_enqueue_created_notification after insert on public.orders
for each row execute function private.enqueue_order_created_notification();

create or replace function private.enqueue_order_status_notification()
returns trigger
language plpgsql
security definer
set search_path = public, private
as $$
begin
  if new.status is distinct from old.status then
    insert into public.notifications (user_id, order_id, kind, title, message)
    values (new.user_id, new.id, 'order_status', 'Order status updated', 'Your order ' || new.order_reference || ' is now ' || replace(new.status::text, '_', ' ') || '.');
    insert into public.operational_alerts (category, order_id, title, detail)
    values ('order_status', new.id, 'Order status changed', 'Order ' || new.order_reference || ' moved from ' || replace(old.status::text, '_', ' ') || ' to ' || replace(new.status::text, '_', ' ') || '.');
  end if;
  return new;
end;
$$;

create trigger orders_enqueue_status_notification after update of status on public.orders
for each row execute function private.enqueue_order_status_notification();

create or replace function private.enqueue_review_submission_alert()
returns trigger
language plpgsql
security definer
set search_path = public, private
as $$
begin
  insert into public.notifications (user_id, order_id, kind, title, message)
  values (new.user_id, new.order_id, 'review_submitted', 'Review received', 'Thank you for sharing your care experience. Your review is awaiting moderation.');
  insert into public.operational_alerts (category, order_id, review_id, title, detail)
  select 'review_submitted', new.order_id, new.id, 'Review awaiting moderation', 'A customer submitted a ' || new.rating::text || '-star review for order ' || orders.order_reference || '.'
  from public.orders where orders.id = new.order_id;
  return new;
end;
$$;

create trigger reviews_enqueue_submission_alert after insert on public.reviews
for each row execute function private.enqueue_review_submission_alert();

create or replace function private.enqueue_review_moderation_notification()
returns trigger
language plpgsql
security definer
set search_path = public, private
as $$
begin
  if new.status is distinct from old.status then
    insert into public.notifications (user_id, order_id, kind, title, message)
    values (
      new.user_id,
      new.order_id,
      'review_moderated',
      'Review moderation update',
      case new.status when 'approved' then 'Your review has been approved and may now appear publicly.' else 'Your review was not approved for public display.' end
    );
  end if;
  return new;
end;
$$;

create trigger reviews_enqueue_moderation_notification after update of status on public.reviews
for each row execute function private.enqueue_review_moderation_notification();

revoke all on function private.enqueue_order_created_notification() from public, anon, authenticated;
revoke all on function private.enqueue_order_status_notification() from public, anon, authenticated;
revoke all on function private.enqueue_review_submission_alert() from public, anon, authenticated;
revoke all on function private.enqueue_review_moderation_notification() from public, anon, authenticated;
