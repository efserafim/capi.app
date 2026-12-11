-- Despesas do financeiro + logo do estúdio no perfil

alter table public.profiles
  add column if not exists logo_path text;

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  description text not null,
  amount_cents integer not null check (amount_cents > 0),
  category text not null default 'outro'
    check (category in ('produto', 'aluguel', 'marketing', 'equipamento', 'outro')),
  spent_on date not null,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists expenses_user_id_idx on public.expenses (user_id);
create index if not exists expenses_user_spent_on_idx
  on public.expenses (user_id, spent_on);

create trigger expenses_set_updated_at
before update on public.expenses
for each row execute function public.set_updated_at();

alter table public.expenses enable row level security;

create policy "expenses_select_own"
  on public.expenses for select
  using (user_id = auth.uid());

create policy "expenses_insert_own"
  on public.expenses for insert
  with check (user_id = auth.uid());

create policy "expenses_update_own"
  on public.expenses for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "expenses_delete_own"
  on public.expenses for delete
  using (user_id = auth.uid());
