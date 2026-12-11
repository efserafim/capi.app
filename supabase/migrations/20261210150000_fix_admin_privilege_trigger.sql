-- Service role (auth.uid() null) precisa poder alterar role/access_status

create or replace function public.enforce_profile_privilege_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Chamadas sem usuário (service role / jobs) podem alterar privilégios
  if auth.uid() is null then
    return new;
  end if;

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
