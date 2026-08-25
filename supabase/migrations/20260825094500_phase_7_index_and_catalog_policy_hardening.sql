-- Phase 7 production performance hardening.
-- Preserve public active-catalog access while keeping inactive-record visibility
-- limited to administrators, without overlapping permissive authenticated reads.

create index if not exists orders_address_id_idx on public.orders (address_id);
create index if not exists orders_service_area_id_idx on public.orders (service_area_id);
create index if not exists orders_pickup_slot_id_idx on public.orders (pickup_slot_id);
create index if not exists orders_delivery_slot_id_idx on public.orders (delivery_slot_id);
create index if not exists order_items_service_id_idx on public.order_items (service_id);
create index if not exists order_status_history_changed_by_profile_id_idx on public.order_status_history (changed_by_profile_id);
create index if not exists notifications_order_id_idx on public.notifications (order_id);
create index if not exists operational_alerts_order_id_idx on public.operational_alerts (order_id);
create index if not exists operational_alerts_review_id_idx on public.operational_alerts (review_id);
create index if not exists reviews_moderated_by_profile_id_idx on public.reviews (moderated_by_profile_id);

drop policy service_categories_public_read_active on public.service_categories;
drop policy service_categories_admin_read_all on public.service_categories;
create policy service_categories_anon_read_active on public.service_categories for select to anon using (is_active);
create policy service_categories_authenticated_read_active_or_admin on public.service_categories for select to authenticated using (is_active or private.is_admin());

drop policy services_public_read_active on public.services;
drop policy services_admin_read_all on public.services;
create policy services_anon_read_active on public.services for select to anon using (is_active);
create policy services_authenticated_read_active_or_admin on public.services for select to authenticated using (is_active or private.is_admin());

drop policy service_prices_public_read_active on public.service_prices;
drop policy service_prices_admin_read_all on public.service_prices;
create policy service_prices_anon_read_active on public.service_prices for select to anon using (is_active and active_from <= timezone('utc', now()) and (active_until is null or active_until >= timezone('utc', now())));
create policy service_prices_authenticated_read_active_or_admin on public.service_prices for select to authenticated using ((is_active and active_from <= timezone('utc', now()) and (active_until is null or active_until >= timezone('utc', now()))) or private.is_admin());

drop policy business_settings_public_read on public.business_settings;
drop policy business_settings_admin_read_all on public.business_settings;
create policy business_settings_anon_read_public on public.business_settings for select to anon using (is_public);
create policy business_settings_authenticated_read_public_or_admin on public.business_settings for select to authenticated using (is_public or private.is_admin());

drop policy service_areas_public_read_active on public.service_areas;
drop policy service_areas_admin_read_all on public.service_areas;
create policy service_areas_anon_read_active on public.service_areas for select to anon using (active);
create policy service_areas_authenticated_read_active_or_admin on public.service_areas for select to authenticated using (active or private.is_admin());

drop policy time_slots_public_read_active on public.time_slots;
drop policy time_slots_admin_read_all on public.time_slots;
create policy time_slots_anon_read_active on public.time_slots for select to anon using (active and starts_at > timezone('utc', now()) and booked_count < capacity);
create policy time_slots_authenticated_read_active_or_admin on public.time_slots for select to authenticated using ((active and starts_at > timezone('utc', now()) and booked_count < capacity) or private.is_admin());
