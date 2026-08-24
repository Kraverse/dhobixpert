-- Anonymous catalog reads must not execute the private administrator helper.
-- Administrator visibility of inactive records is provided by separate authenticated policies.

drop policy service_categories_public_read_active on public.service_categories;
drop policy services_public_read_active on public.services;
drop policy service_prices_public_read_active on public.service_prices;
drop policy business_settings_public_read on public.business_settings;
drop policy service_areas_public_read_active on public.service_areas;

create policy service_categories_public_read_active on public.service_categories for select to anon, authenticated using (is_active);
create policy service_categories_admin_read_all on public.service_categories for select to authenticated using (private.is_admin());

create policy services_public_read_active on public.services for select to anon, authenticated using (is_active);
create policy services_admin_read_all on public.services for select to authenticated using (private.is_admin());

create policy service_prices_public_read_active on public.service_prices for select to anon, authenticated using (is_active and active_from <= timezone('utc', now()) and (active_until is null or active_until >= timezone('utc', now())));
create policy service_prices_admin_read_all on public.service_prices for select to authenticated using (private.is_admin());

create policy business_settings_public_read on public.business_settings for select to anon, authenticated using (is_public);
create policy business_settings_admin_read_all on public.business_settings for select to authenticated using (private.is_admin());

create policy service_areas_public_read_active on public.service_areas for select to anon, authenticated using (active);
create policy service_areas_admin_read_all on public.service_areas for select to authenticated using (private.is_admin());
