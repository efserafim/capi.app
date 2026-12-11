-- Conta admin da plataforma: papel, liberação de uso e proteção de colunas

alter table public.profiles
  add column if not exists role text not null default 'user'
    check (role in ('user', 'admin')),
  add column if not exists access_status text not null default 'pending'
    check (access_status in ('pending', 'active', 'blocked')),
  add column if not exists access_note text,
  add column if not exists liberated_at timestamptz,
  add column if not exists liberated_by uuid references auth.users (id) on delete set null;

create index if not exists profiles_access_status_idx
  on public.profiles (access_status);

create index if not exists profiles_role_idx
  on public.profiles (role);

-- Contas já existentes continuam liberadas
update public.profiles
set access_status = 'active',
    liberated_at = coalesce(liberated_at, timezone('utc', now()))
where access_status = 'pending';

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

revoke all on function public.is_platform_admin() from public;
grant execute on function public.is_platform_admin() to authenticated;

create or replace function public.enforce_profile_privilege_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_platform_admin() then
    new.role := old.role;
    new.access_status := old.access_status;
    new.access_note := old.access_note;
    new.liberated_at := old.liberated_at;
    new.liberated_by := old.liberated_by;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_enforce_privileges on public.profiles;
create trigger profiles_enforce_privileges
before update on public.profiles
for each row execute function public.enforce_profile_privilege_columns();

drop policy if exists "profiles_select_admin" on public.profiles;
create policy "profiles_select_admin"
  on public.profiles for select
  using (public.is_platform_admin());

drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin"
  on public.profiles for update
  using (public.is_platform_admin())
  with check (public.is_platform_admin());
