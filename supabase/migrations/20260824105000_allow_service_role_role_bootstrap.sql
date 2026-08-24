-- Allow only Supabase's server-only service role (or an existing app administrator)
-- to change profile roles. Customer JWTs remain unable to self-promote.

create or replace function public.prevent_unauthorized_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role
     and auth.role() <> 'service_role'
     and not public.is_admin() then
    raise exception 'Only an administrator may change a profile role';
  end if;
  return new;
end;
$$;
