-- Banner personalizado do Início (substitui a foto de fundo padrão).

alter table public.profiles
  add column if not exists banner_path text;

comment on column public.profiles.banner_path is
  'Caminho no storage do banner do Início; null usa o padrão do app';
