-- DhobyExpert Phase C: Supabase Auth profile layer, service catalog foundation, and customer RLS.
-- Development catalog records below are explicitly non-production and contain no customer data.

create extension if not exists pgcrypto;

create type public.app_role as enum ('customer', 'admin', 'delivery_partner');
create type public.service_pricing_type as enum ('per_piece', 'per_kg', 'fixed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  avatar_url text,
  role public.app_role not null default 'customer',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint profiles_phone_length check (phone is null or char_length(phone) between 7 and 24)
);

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default 'Home',
  full_name text not null,
  phone text not null,
  address_line text not null,
  apartment text,
  landmark text,
  city text not null,
  state text not null,
  postal_code text not null,
  latitude numeric(10, 7),
  longitude numeric(10, 7),
  is_default boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint addresses_latitude_range check (latitude is null or latitude between -90 and 90),
  constraint addresses_longitude_range check (longitude is null or longitude between -180 and 180),
  constraint addresses_postal_code_length check (char_length(postal_code) between 3 and 16)
);

create table public.service_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  constraint service_categories_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.service_categories(id) on delete restrict,
  name text not null,
  slug text not null unique,
  description text,
  pricing_type public.service_pricing_type not null,
  is_active boolean not null default true,
  image_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint services_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create table public.service_prices (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services(id) on delete cascade,
  price numeric(12, 2) not null check (price >= 0),
  unit text not null,
  active_from timestamptz not null default timezone('utc', now()),
  active_until timestamptz,
  is_active boolean not null default true,
  constraint service_prices_valid_window check (active_until is null or active_until >= active_from),
  constraint service_prices_unit_length check (char_length(unit) between 1 and 32)
);

create table public.business_settings (
  key text primary key,
  value jsonb not null,
  is_public boolean not null default false,
  updated_at timestamptz not null default timezone('utc', now()),
  constraint business_settings_key_format check (key ~ '^[a-z0-9_]+$')
);

create table public.service_areas (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text not null,
  state text not null,
  postal_codes text[] not null default '{}',
  active boolean not null default true,
  delivery_fee numeric(12, 2) not null default 0 check (delivery_fee >= 0),
  minimum_order numeric(12, 2) not null default 0 check (minimum_order >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  constraint service_areas_name_city_state_unique unique (name, city, state)
);

create index addresses_user_id_idx on public.addresses(user_id);
create unique index addresses_one_default_per_user_idx on public.addresses(user_id) where is_default;
create index service_categories_active_sort_idx on public.service_categories(is_active, sort_order);
create index services_category_active_idx on public.services(category_id, is_active);
create index service_prices_active_lookup_idx on public.service_prices(service_id, is_active, active_from desc);
create index service_areas_active_city_idx on public.service_areas(active, city);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger addresses_set_updated_at before update on public.addresses
for each row execute function public.set_updated_at();
create trigger services_set_updated_at before update on public.services
for each row execute function public.set_updated_at();
create trigger business_settings_set_updated_at before update on public.business_settings
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger auth_user_profile_after_insert
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.prevent_unauthorized_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Only an administrator may change a profile role';
  end if;
  return new;
end;
$$;

create trigger profiles_guard_role_before_update
before update on public.profiles
for each row execute function public.prevent_unauthorized_role_change();

alter table public.profiles enable row level security;
alter table public.addresses enable row level security;
alter table public.service_categories enable row level security;
alter table public.services enable row level security;
alter table public.service_prices enable row level security;
alter table public.business_settings enable row level security;
alter table public.service_areas enable row level security;

create policy profiles_select_self_or_admin on public.profiles
for select to authenticated
using ((select auth.uid()) = id or public.is_admin());

create policy profiles_update_self_or_admin on public.profiles
for update to authenticated
using ((select auth.uid()) = id or public.is_admin())
with check ((select auth.uid()) = id or public.is_admin());

create policy addresses_select_self_or_admin on public.addresses
for select to authenticated
using ((select auth.uid()) = user_id or public.is_admin());

create policy addresses_insert_self on public.addresses
for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy addresses_update_self_or_admin on public.addresses
for update to authenticated
using ((select auth.uid()) = user_id or public.is_admin())
with check ((select auth.uid()) = user_id or public.is_admin());

create policy addresses_delete_self_or_admin on public.addresses
for delete to authenticated
using ((select auth.uid()) = user_id or public.is_admin());

create policy service_categories_public_read_active on public.service_categories
for select to anon, authenticated
using (is_active or public.is_admin());
create policy service_categories_admin_write on public.service_categories
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy services_public_read_active on public.services
for select to anon, authenticated
using (is_active or public.is_admin());
create policy services_admin_write on public.services
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy service_prices_public_read_active on public.service_prices
for select to anon, authenticated
using (is_active and active_from <= timezone('utc', now()) and (active_until is null or active_until >= timezone('utc', now())) or public.is_admin());
create policy service_prices_admin_write on public.service_prices
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy business_settings_public_read on public.business_settings
for select to anon, authenticated
using (is_public or public.is_admin());
create policy business_settings_admin_write on public.business_settings
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy service_areas_public_read_active on public.service_areas
for select to anon, authenticated
using (active or public.is_admin());
create policy service_areas_admin_write on public.service_areas
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

insert into public.service_categories (name, slug, description, is_active, sort_order)
values ('DEMO — Development Laundry', 'demo-development-laundry', 'Development-only catalog category. Not production service data.', false, 999)
on conflict (slug) do nothing;

insert into public.services (category_id, name, slug, description, pricing_type, is_active)
select id, 'DEMO — Development Wash & Fold', 'demo-development-wash-fold', 'Development-only service used to validate catalog access. Not production service data.', 'per_kg', false
from public.service_categories where slug = 'demo-development-laundry'
on conflict (slug) do nothing;

insert into public.service_prices (service_id, price, unit, is_active)
select s.id, 0, 'demo_kg', false
from public.services as s
where s.slug = 'demo-development-wash-fold'
  and not exists (select 1 from public.service_prices as sp where sp.service_id = s.id);

insert into public.business_settings (key, value, is_public)
values ('development_catalog_notice', '{"message":"Development-only demo configuration. Do not use as production service content."}'::jsonb, false)
on conflict (key) do nothing;

insert into public.service_areas (name, city, state, postal_codes, active, delivery_fee, minimum_order)
values ('DEMO — Not for Production', 'Development', 'Test', array['000000'], false, 0, 0)
on conflict (name, city, state) do nothing;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.handle_new_user() to supabase_auth_admin;
