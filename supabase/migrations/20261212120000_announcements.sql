-- Customer-facing and internal announcements for the owner console.
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 140),
  body text not null check (char_length(body) between 1 and 2000),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  audience text not null default 'internal' check (audience in ('internal', 'customers')),
  publish_at timestamptz,
  created_by_profile_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists announcements_status_audience_publish_idx
  on public.announcements(status, audience, publish_at desc);

drop trigger if exists announcements_set_updated_at on public.announcements;
create trigger announcements_set_updated_at before update on public.announcements
for each row execute function public.set_updated_at();

alter table public.announcements enable row level security;
drop policy if exists announcements_public_read_published on public.announcements;
create policy announcements_public_read_published on public.announcements
for select to anon, authenticated using (
  status = 'published' and audience = 'customers'
  and (publish_at is null or publish_at <= timezone('utc', now()))
);
drop policy if exists announcements_admin_all on public.announcements;
create policy announcements_admin_all on public.announcements
for all to authenticated using (private.is_admin()) with check (private.is_admin());

grant select on public.announcements to anon, authenticated;
grant insert, update, delete on public.announcements to authenticated;
