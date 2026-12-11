-- Assinatura opcional da profissional no termo da paciente.

alter table public.patient_terms
  add column if not exists professional_signature_path text;

comment on column public.patient_terms.professional_signature_path is
  'Caminho no storage da assinatura digital da profissional (opcional)';
