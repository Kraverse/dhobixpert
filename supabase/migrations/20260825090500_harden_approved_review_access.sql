-- Public review cards are served by the server-authorized API, not a database
-- view. This avoids a security-definer view and keeps user/order identifiers
-- unavailable to anonymous database clients.
drop view if exists public.approved_reviews;
