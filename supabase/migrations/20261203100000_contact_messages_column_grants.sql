-- Restrict public contact submissions to the fields accepted by the API.
-- Table-level INSERT grants previously allowed callers to set status/timestamps.
revoke insert on table public.contact_messages from anon, authenticated;
grant insert (user_id, name, phone, email, topic, message)
on table public.contact_messages to anon, authenticated;
