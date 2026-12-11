-- Posição da assinatura no PDF do termo de procedimento (frações 0–1).
-- signature_y: 0 = topo da página, 1 = base (coordenada de UI).

alter table public.term_templates
  add column if not exists signature_page integer,
  add column if not exists signature_x double precision,
  add column if not exists signature_y double precision,
  add column if not exists signature_w double precision;

comment on column public.term_templates.signature_page is
  'Página 1-based onde a assinatura é colocada';
comment on column public.term_templates.signature_x is
  'Fração da largura (0–1) a partir da esquerda';
comment on column public.term_templates.signature_y is
  'Fração da altura (0–1) a partir do topo';
comment on column public.term_templates.signature_w is
  'Largura da assinatura como fração da largura da página';
