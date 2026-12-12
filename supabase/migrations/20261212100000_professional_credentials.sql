-- Credenciais profissionais usadas no cabeçalho dos TCLEs.

alter table public.profiles
  add column if not exists professional_title text,
  add column if not exists professional_registry text;

comment on column public.profiles.professional_title is
  'Título profissional exibido no termo (ex.: Farmacêutica Esteta)';
comment on column public.profiles.professional_registry is
  'Registro profissional (ex.: 32108/CRF-RF)';
