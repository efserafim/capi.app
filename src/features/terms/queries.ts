import { requireUser } from "@/features/patients/auth";
import { DEFAULT_TERM_TEMPLATES } from "@/features/terms/defaults";
import { PATIENT_MEDIA_BUCKET } from "@/lib/constants";
import { createSignedMediaUrl } from "@/lib/supabase/storage";
import type { Tables } from "@/lib/supabase/types";

export type TermTemplate = Tables<"term_templates">;
export type PatientTerm = Tables<"patient_terms">;

export type TermTemplateWithUrl = TermTemplate & {
  pdfUrl: string | null;
};

export async function ensureDefaultTermTemplates(): Promise<TermTemplate[]> {
  const { supabase, user } = await requireUser();
  const { data: existing, error } = await supabase
    .from("term_templates")
    .select("*")
    .eq("user_id", user.id)
    .order("type")
    .order("created_at");

  if (error) {
    throw new Error("Não foi possível carregar os modelos de termo.");
  }

  if (existing && existing.length > 0) {
    return existing;
  }

  const { data: inserted, error: insertError } = await supabase
    .from("term_templates")
    .insert(
      DEFAULT_TERM_TEMPLATES.map((template) => ({
        user_id: user.id,
        ...template,
        source: "text" as const,
        active: true,
      })),
    )
    .select("*");

  if (insertError) {
    throw new Error("Não foi possível criar os modelos padrão.");
  }

  return inserted ?? [];
}

export async function listTermTemplatesWithUrls(): Promise<
  TermTemplateWithUrl[]
> {
  const { supabase } = await requireUser();
  const templates = await ensureDefaultTermTemplates();

  return Promise.all(
    templates.map(async (template) => ({
      ...template,
      pdfUrl:
        template.source === "pdf" && template.pdf_path
          ? await createSignedMediaUrl(supabase, template.pdf_path)
          : null,
    })),
  );
}

export async function listPatientTerms(patientId: string) {
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("patient_terms")
    .select("*")
    .eq("user_id", user.id)
    .eq("patient_id", patientId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Não foi possível carregar os termos.");
  }

  return Promise.all(
    (data ?? []).map(async (term) => ({
      ...term,
      signatureUrl: term.signature_path
        ? await createSignedMediaUrl(supabase, term.signature_path)
        : null,
      signedPdfUrl: term.signed_pdf_path
        ? await createSignedMediaUrl(supabase, term.signed_pdf_path)
        : null,
    })),
  );
}

export function fillTermBody(
  body: string,
  patient: {
    name: string;
    cpf: string | null;
    phone: string;
  },
) {
  const today = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
  }).format(new Date());

  return body
    .replaceAll("{nome}", patient.name)
    .replaceAll("{cpf}", patient.cpf ?? "não informado")
    .replaceAll("{telefone}", patient.phone)
    .replaceAll("{data}", today);
}

export async function downloadStorageBytes(
  path: string,
): Promise<Uint8Array | null> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase.storage
    .from(PATIENT_MEDIA_BUCKET)
    .download(path);

  if (error || !data) {
    return null;
  }

  return new Uint8Array(await data.arrayBuffer());
}
