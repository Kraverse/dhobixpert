create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  name text not null check (char_length(trim(name)) between 2 and 120),
  phone text not null check (char_length(trim(phone)) between 7 and 30),
  email text not null check (char_length(trim(email)) between 5 and 254),
  topic text not null check (char_length(trim(topic)) between 2 and 160),
  message text not null check (char_length(trim(message)) between 2 and 5000),
  status text not null default 'new' check (status in ('new','read','resolved')),
  read_at timestamptz,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists contact_messages_created_at_idx on public.contact_messages (created_at desc);
create index if not exists contact_messages_status_idx on public.contact_messages (status, created_at desc);
create index if not exists contact_messages_user_id_idx on public.contact_messages (user_id);

alter table public.contact_messages enable row level security;

revoke all on table public.contact_messages from public;
grant insert on table public.contact_messages to anon, authenticated;

drop policy if exists "Public contact form may create messages" on public.contact_messages;
create policy "Public contact form may create messages"
on public.contact_messages
for insert
to anon, authenticated
with check (
  user_id is null or user_id = auth.uid()
);

comment on table public.contact_messages is 'Customer enquiries submitted through the public contact form. Admin access is granted through the server-side admin client.';
