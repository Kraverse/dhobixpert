-- `FOR ALL` includes SELECT. Split each administrative write policy into
-- command-specific policies so the authenticated catalog read policy is the
-- only permissive SELECT policy for that role.

drop policy service_categories_admin_write on public.service_categories;
create policy service_categories_admin_insert on public.service_categories for insert to authenticated with check (private.is_admin());
create policy service_categories_admin_update on public.service_categories for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy service_categories_admin_delete on public.service_categories for delete to authenticated using (private.is_admin());

drop policy services_admin_write on public.services;
create policy services_admin_insert on public.services for insert to authenticated with check (private.is_admin());
create policy services_admin_update on public.services for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy services_admin_delete on public.services for delete to authenticated using (private.is_admin());

drop policy service_prices_admin_write on public.service_prices;
create policy service_prices_admin_insert on public.service_prices for insert to authenticated with check (private.is_admin());
create policy service_prices_admin_update on public.service_prices for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy service_prices_admin_delete on public.service_prices for delete to authenticated using (private.is_admin());

drop policy business_settings_admin_write on public.business_settings;
create policy business_settings_admin_insert on public.business_settings for insert to authenticated with check (private.is_admin());
create policy business_settings_admin_update on public.business_settings for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy business_settings_admin_delete on public.business_settings for delete to authenticated using (private.is_admin());

drop policy service_areas_admin_write on public.service_areas;
create policy service_areas_admin_insert on public.service_areas for insert to authenticated with check (private.is_admin());
create policy service_areas_admin_update on public.service_areas for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy service_areas_admin_delete on public.service_areas for delete to authenticated using (private.is_admin());

drop policy time_slots_admin_write on public.time_slots;
create policy time_slots_admin_insert on public.time_slots for insert to authenticated with check (private.is_admin());
create policy time_slots_admin_update on public.time_slots for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy time_slots_admin_delete on public.time_slots for delete to authenticated using (private.is_admin());
