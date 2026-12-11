-- Termos de procedimento (consent) podem ser PDF importado;
-- uso de imagem e LGPD continuam como texto.

alter table public.term_templates
  add column if not exists source text not null default 'text'
    check (source in ('text', 'pdf')),
  add column if not exists pdf_path text;

alter table public.term_templates
  alter column body drop not null;

alter table public.term_templates
  drop constraint if exists term_templates_body_or_pdf;

alter table public.term_templates
  add constraint term_templates_body_or_pdf check (
    (source = 'text' and body is not null and length(trim(body)) > 0)
    or (source = 'pdf')
  );

alter table public.patient_terms
  add column if not exists signed_pdf_path text;

comment on column public.term_templates.source is
  'text = corpo editável; pdf = arquivo importado (procedimento)';
comment on column public.term_templates.pdf_path is
  'Caminho no bucket patient-media para o PDF do modelo';
comment on column public.patient_terms.signed_pdf_path is
  'PDF do termo com assinatura digital embutida';
