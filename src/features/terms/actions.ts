"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/features/patients/auth";
import { fillTermBody } from "@/features/terms/queries";
import { uploadPatientMedia } from "@/lib/supabase/storage";

export type TermActionState = {
  error?: string;
  success?: string;
};

const textTemplateSchema = z.object({
  id: z.string().uuid().optional(),
  type: z.enum(["consent", "image_use", "lgpd"]),
  title: z.string().trim().min(3),
  body: z.string().trim().min(20),
  active: z.boolean(),
});

function dataUrlToBytes(dataUrl: string) {
  const base64 = dataUrl.split(",")[1];
  if (!base64) return null;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function saveTermTemplate(
  _prev: TermActionState,
  formData: FormData,
): Promise<TermActionState> {
  const parsed = textTemplateSchema.safeParse({
    id: formData.get("id") || undefined,
    type: formData.get("type"),
    title: formData.get("title"),
    body: formData.get("body"),
    active: formData.get("active") === "on" || formData.get("active") === "true",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const { supabase, user } = await requireUser();

  if (parsed.data.id) {
    const { data: existing } = await supabase
      .from("term_templates")
      .select("source")
      .eq("user_id", user.id)
      .eq("id", parsed.data.id)
      .maybeSingle();

    if (!existing || existing.source === "pdf") {
      return {
        error: "Modelo não encontrado. Crie um novo termo em texto.",
      };
    }

    const { error } = await supabase
      .from("term_templates")
      .update({
        title: parsed.data.title,
        body: parsed.data.body,
        active: parsed.data.active,
        type: parsed.data.type,
        source: "text",
        pdf_path: null,
      })
      .eq("user_id", user.id)
      .eq("id", parsed.data.id);
    if (error) return { error: "Não foi possível salvar o modelo." };
  } else {
    const { error } = await supabase.from("term_templates").insert({
      user_id: user.id,
      title: parsed.data.title,
      body: parsed.data.body,
      active: parsed.data.active,
      type: parsed.data.type,
      source: "text",
    });
    if (error) return { error: "Não foi possível criar o modelo." };
  }

  revalidatePath("/configuracoes/termos");
  revalidatePath("/pacientes");
  return { success: "Modelo salvo." };
}

export async function signPatientTerm(
  _prev: TermActionState,
  formData: FormData,
): Promise<TermActionState> {
  const patientId = String(formData.get("patient_id") ?? "");
  const templateId = String(formData.get("template_id") ?? "");
  const signatureDataUrl = String(formData.get("signature_data") ?? "");
  const professionalDataUrl = String(
    formData.get("professional_signature_data") ?? "",
  );

  if (!patientId || !templateId || !signatureDataUrl.startsWith("data:image")) {
    return { error: "Assinatura da paciente e modelo são obrigatórios." };
  }

  const signatureBytes = dataUrlToBytes(signatureDataUrl);
  if (!signatureBytes) {
    return { error: "Assinatura da paciente inválida." };
  }

  const professionalBytes = professionalDataUrl.startsWith("data:image")
    ? dataUrlToBytes(professionalDataUrl)
    : null;
  if (professionalDataUrl.startsWith("data:image") && !professionalBytes) {
    return { error: "Assinatura da profissional inválida." };
  }

  const { supabase, user } = await requireUser();
  const [{ data: patient }, { data: template }] = await Promise.all([
    supabase
      .from("patients")
      .select("id, name, cpf, phone")
      .eq("user_id", user.id)
      .eq("id", patientId)
      .maybeSingle(),
    supabase
      .from("term_templates")
      .select("*")
      .eq("user_id", user.id)
      .eq("id", templateId)
      .maybeSingle(),
  ]);

  if (!patient || !template) {
    return { error: "Paciente ou modelo não encontrado." };
  }

  if (template.source === "pdf" || !template.body) {
    return {
      error:
        "Este modelo não está disponível. Crie um termo em texto em Configurações → Termos.",
    };
  }

  const filled = fillTermBody(template.body, patient);
  const signedAt = new Date().toISOString();
  const { data: term, error } = await supabase
    .from("patient_terms")
    .insert({
      user_id: user.id,
      patient_id: patientId,
      template_id: templateId,
      title: template.title,
      filled_content: filled,
      signed_at: signedAt,
    })
    .select("id")
    .single();

  if (error || !term) {
    return { error: "Não foi possível salvar o termo." };
  }

  const signaturePath = `${user.id}/${patientId}/signatures/${term.id}.png`;
  let professionalPath: string | null = null;

  try {
    await uploadPatientMedia(
      supabase,
      signaturePath,
      new Blob([new Uint8Array(signatureBytes)], { type: "image/png" }),
      "image/png",
    );

    if (professionalBytes) {
      professionalPath = `${user.id}/${patientId}/signatures/${term.id}-profissional.png`;
      await uploadPatientMedia(
        supabase,
        professionalPath,
        new Blob([new Uint8Array(professionalBytes)], { type: "image/png" }),
        "image/png",
      );
    }
  } catch {
    await supabase
      .from("patient_terms")
      .delete()
      .eq("id", term.id)
      .eq("user_id", user.id);
    return { error: "Falha ao salvar a assinatura." };
  }

  await supabase
    .from("patient_terms")
    .update({
      signature_path: signaturePath,
      professional_signature_path: professionalPath,
    })
    .eq("id", term.id)
    .eq("user_id", user.id);

  revalidatePath(`/pacientes/${patientId}/termos`);
  return { success: "Termo assinado e registrado." };
}
