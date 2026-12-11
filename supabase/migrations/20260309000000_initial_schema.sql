-- Lion Care — schema inicial, índices, RLS e storage
-- Fuso de negócio: America/Sao_Paulo (aplicado na aplicação)
-- Valores monetários: centavos (integer)

create extension if not exists unaccent;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create or replace function public.current_user_id()
returns uuid
language sql
stable
as $$
  select auth.uid();
$$;

-- ---------------------------------------------------------------------------
-- profiles (metadados opcionais da profissional)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  clinic_name text,
  phone text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (id = auth.uid());

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (id = auth.uid());

create policy "profiles_update_own"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- Cria profile automaticamente no signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1))
  );
  insert into public.app_settings (user_id)
  values (new.id);
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- app_settings
-- ---------------------------------------------------------------------------
create table public.app_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  whatsapp_reminder_template text not null default
    'Olá {nome}! Lembrete do seu atendimento de {servico} em {data} às {hora}. Até breve! ✨',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger app_settings_set_updated_at
before update on public.app_settings
for each row execute function public.set_updated_at();

alter table public.app_settings enable row level security;

create policy "app_settings_select_own"
  on public.app_settings for select
  using (user_id = auth.uid());

create policy "app_settings_insert_own"
  on public.app_settings for insert
  with check (user_id = auth.uid());

create policy "app_settings_update_own"
  on public.app_settings for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Trigger de novo usuário depende de app_settings — criar após a tabela
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- patients
-- ---------------------------------------------------------------------------
create table public.patients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  phone text not null,
  birth_date date,
  cpf text,
  email text,
  address text,
  notes text,
  status text not null default 'active' check (status in ('active', 'inactive')),
  archived_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index patients_user_id_idx on public.patients (user_id);
create index patients_user_name_idx on public.patients (user_id, name);
create index patients_user_phone_idx on public.patients (user_id, phone);
create index patients_user_status_idx on public.patients (user_id, status)
  where archived_at is null;
create index patients_birth_date_idx on public.patients (user_id, birth_date)
  where archived_at is null;

create trigger patients_set_updated_at
before update on public.patients
for each row execute function public.set_updated_at();

alter table public.patients enable row level security;

create policy "patients_select_own"
  on public.patients for select
  using (user_id = auth.uid());

create policy "patients_insert_own"
  on public.patients for insert
  with check (user_id = auth.uid());

create policy "patients_update_own"
  on public.patients for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "patients_delete_own"
  on public.patients for delete
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- anamneses (1:1 com paciente)
-- ---------------------------------------------------------------------------
create table public.anamneses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  patient_id uuid not null unique references public.patients (id) on delete cascade,
  answers jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now())
);

create index anamneses_user_id_idx on public.anamneses (user_id);
create index anamneses_patient_id_idx on public.anamneses (patient_id);

create trigger anamneses_set_updated_at
before update on public.anamneses
for each row execute function public.set_updated_at();

alter table public.anamneses enable row level security;

create policy "anamneses_select_own"
  on public.anamneses for select
  using (user_id = auth.uid());

create policy "anamneses_insert_own"
  on public.anamneses for insert
  with check (user_id = auth.uid());

create policy "anamneses_update_own"
  on public.anamneses for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "anamneses_delete_own"
  on public.anamneses for delete
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- services
-- ---------------------------------------------------------------------------
create table public.services (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  price_cents integer not null check (price_cents >= 0),
  duration_minutes integer not null check (duration_minutes > 0),
  active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index services_user_id_idx on public.services (user_id);
create index services_user_active_idx on public.services (user_id, active);

create trigger services_set_updated_at
before update on public.services
for each row execute function public.set_updated_at();

alter table public.services enable row level security;

create policy "services_select_own"
  on public.services for select
  using (user_id = auth.uid());

create policy "services_insert_own"
  on public.services for insert
  with check (user_id = auth.uid());

create policy "services_update_own"
  on public.services for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "services_delete_own"
  on public.services for delete
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- appointments
-- ---------------------------------------------------------------------------
create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  patient_id uuid not null references public.patients (id) on delete restrict,
  service_id uuid not null references public.services (id) on delete restrict,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'completed', 'cancelled', 'no_show')),
  charged_cents integer check (charged_cents is null or charged_cents >= 0),
  payment_method text check (
    payment_method is null
    or payment_method in ('pix', 'cash', 'card')
  ),
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint appointments_ends_after_starts check (ends_at > starts_at)
);

create index appointments_user_starts_idx on public.appointments (user_id, starts_at);
create index appointments_user_status_idx on public.appointments (user_id, status);
create index appointments_patient_id_idx on public.appointments (patient_id);
create index appointments_service_id_idx on public.appointments (service_id);

create trigger appointments_set_updated_at
before update on public.appointments
for each row execute function public.set_updated_at();

alter table public.appointments enable row level security;

create policy "appointments_select_own"
  on public.appointments for select
  using (user_id = auth.uid());

create policy "appointments_insert_own"
  on public.appointments for insert
  with check (user_id = auth.uid());

create policy "appointments_update_own"
  on public.appointments for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "appointments_delete_own"
  on public.appointments for delete
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- evolutions
-- ---------------------------------------------------------------------------
create table public.evolutions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  patient_id uuid not null references public.patients (id) on delete cascade,
  appointment_id uuid references public.appointments (id) on delete set null,
  service_id uuid references public.services (id) on delete set null,
  performed_at timestamptz not null default timezone('utc', now()),
  procedure_description text not null default '',
  products_used text,
  notes text,
  next_steps text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index evolutions_user_patient_idx on public.evolutions (user_id, patient_id, performed_at desc);
create index evolutions_appointment_id_idx on public.evolutions (appointment_id);

create trigger evolutions_set_updated_at
before update on public.evolutions
for each row execute function public.set_updated_at();

alter table public.evolutions enable row level security;

create policy "evolutions_select_own"
  on public.evolutions for select
  using (user_id = auth.uid());

create policy "evolutions_insert_own"
  on public.evolutions for insert
  with check (user_id = auth.uid());

create policy "evolutions_update_own"
  on public.evolutions for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "evolutions_delete_own"
  on public.evolutions for delete
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- evolution_photos
-- ---------------------------------------------------------------------------
create table public.evolution_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  evolution_id uuid not null references public.evolutions (id) on delete cascade,
  kind text not null check (kind in ('before', 'after')),
  storage_path text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create index evolution_photos_evolution_id_idx on public.evolution_photos (evolution_id);
create index evolution_photos_user_id_idx on public.evolution_photos (user_id);

alter table public.evolution_photos enable row level security;

create policy "evolution_photos_select_own"
  on public.evolution_photos for select
  using (user_id = auth.uid());

create policy "evolution_photos_insert_own"
  on public.evolution_photos for insert
  with check (user_id = auth.uid());

create policy "evolution_photos_update_own"
  on public.evolution_photos for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "evolution_photos_delete_own"
  on public.evolution_photos for delete
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- term_templates
-- ---------------------------------------------------------------------------
create table public.term_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null check (type in ('consent', 'image_use', 'lgpd')),
  title text not null,
  body text not null,
  active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index term_templates_user_type_idx on public.term_templates (user_id, type);

create trigger term_templates_set_updated_at
before update on public.term_templates
for each row execute function public.set_updated_at();

alter table public.term_templates enable row level security;

create policy "term_templates_select_own"
  on public.term_templates for select
  using (user_id = auth.uid());

create policy "term_templates_insert_own"
  on public.term_templates for insert
  with check (user_id = auth.uid());

create policy "term_templates_update_own"
  on public.term_templates for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "term_templates_delete_own"
  on public.term_templates for delete
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- patient_terms
-- ---------------------------------------------------------------------------
create table public.patient_terms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  patient_id uuid not null references public.patients (id) on delete cascade,
  template_id uuid references public.term_templates (id) on delete set null,
  title text not null,
  filled_content text not null,
  signature_path text,
  signed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index patient_terms_patient_id_idx on public.patient_terms (patient_id);
create index patient_terms_user_id_idx on public.patient_terms (user_id);

create trigger patient_terms_set_updated_at
before update on public.patient_terms
for each row execute function public.set_updated_at();

alter table public.patient_terms enable row level security;

create policy "patient_terms_select_own"
  on public.patient_terms for select
  using (user_id = auth.uid());

create policy "patient_terms_insert_own"
  on public.patient_terms for insert
  with check (user_id = auth.uid());

create policy "patient_terms_update_own"
  on public.patient_terms for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "patient_terms_delete_own"
  on public.patient_terms for delete
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Storage: bucket privado patient-media
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'patient-media',
  'patient-media',
  false,
  10485760, -- 10 MB
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do nothing;

-- Path esperado: {user_id}/...
create policy "patient_media_select_own"
  on storage.objects for select
  using (
    bucket_id = 'patient-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "patient_media_insert_own"
  on storage.objects for insert
  with check (
    bucket_id = 'patient-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "patient_media_update_own"
  on storage.objects for update
  using (
    bucket_id = 'patient-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'patient-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "patient_media_delete_own"
  on storage.objects for delete
  using (
    bucket_id = 'patient-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
