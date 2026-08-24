-- Keep SECURITY DEFINER helpers out of the REST-exposed public schema and
-- limit trigger functions to the database roles that execute them.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.is_admin()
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

revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

create or replace function public.prevent_unauthorized_role_change()
returns trigger
language plpgsql
security definer
set search_path = public, private
as $$
begin
  if new.role is distinct from old.role
     and auth.role() <> 'service_role'
     and not private.is_admin() then
    raise exception 'Only an administrator may change a profile role';
  end if;
  return new;
end;
$$;

drop policy profiles_select_self_or_admin on public.profiles;
drop policy profiles_update_self_or_admin on public.profiles;
drop policy addresses_select_self_or_admin on public.addresses;
drop policy addresses_update_self_or_admin on public.addresses;
drop policy addresses_delete_self_or_admin on public.addresses;
drop policy service_categories_public_read_active on public.service_categories;
drop policy service_categories_admin_write on public.service_categories;
drop policy services_public_read_active on public.services;
drop policy services_admin_write on public.services;
drop policy service_prices_public_read_active on public.service_prices;
drop policy service_prices_admin_write on public.service_prices;
drop policy business_settings_public_read on public.business_settings;
drop policy business_settings_admin_write on public.business_settings;
drop policy service_areas_public_read_active on public.service_areas;
drop policy service_areas_admin_write on public.service_areas;

create policy profiles_select_self_or_admin on public.profiles for select to authenticated using ((select auth.uid()) = id or private.is_admin());
create policy profiles_update_self_or_admin on public.profiles for update to authenticated using ((select auth.uid()) = id or private.is_admin()) with check ((select auth.uid()) = id or private.is_admin());
create policy addresses_select_self_or_admin on public.addresses for select to authenticated using ((select auth.uid()) = user_id or private.is_admin());
create policy addresses_update_self_or_admin on public.addresses for update to authenticated using ((select auth.uid()) = user_id or private.is_admin()) with check ((select auth.uid()) = user_id or private.is_admin());
create policy addresses_delete_self_or_admin on public.addresses for delete to authenticated using ((select auth.uid()) = user_id or private.is_admin());
create policy service_categories_public_read_active on public.service_categories for select to anon, authenticated using (is_active or private.is_admin());
create policy service_categories_admin_write on public.service_categories for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy services_public_read_active on public.services for select to anon, authenticated using (is_active or private.is_admin());
create policy services_admin_write on public.services for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy service_prices_public_read_active on public.service_prices for select to anon, authenticated using (is_active and active_from <= timezone('utc', now()) and (active_until is null or active_until >= timezone('utc', now())) or private.is_admin());
create policy service_prices_admin_write on public.service_prices for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy business_settings_public_read on public.business_settings for select to anon, authenticated using (is_public or private.is_admin());
create policy business_settings_admin_write on public.business_settings for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy service_areas_public_read_active on public.service_areas for select to anon, authenticated using (active or private.is_admin());
create policy service_areas_admin_write on public.service_areas for all to authenticated using (private.is_admin()) with check (private.is_admin());

revoke all on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.handle_new_user() to supabase_auth_admin;
revoke all on function public.prevent_unauthorized_role_change() from public, anon, authenticated;

drop function public.is_admin();
