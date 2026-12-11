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

const templateSchema = z.object({
  id: z.string().uuid().optional(),
  type: z.enum(["consent", "image_use", "lgpd"]),
  title: z.string().trim().min(3),
  body: z.string().trim().min(20),
  active: z.boolean(),
});

export async function saveTermTemplate(
  _prev: TermActionState,
  formData: FormData,
): Promise<TermActionState> {
  const parsed = templateSchema.safeParse({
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
    const { error } = await supabase
      .from("term_templates")
      .update({
        title: parsed.data.title,
        body: parsed.data.body,
        active: parsed.data.active,
        type: parsed.data.type,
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

  if (!patientId || !templateId || !signatureDataUrl.startsWith("data:image")) {
    return { error: "Assinatura e modelo são obrigatórios." };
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

  const filled = fillTermBody(template.body, patient);
  const { data: term, error } = await supabase
    .from("patient_terms")
    .insert({
      user_id: user.id,
      patient_id: patientId,
      template_id: templateId,
      title: template.title,
      filled_content: filled,
      signed_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (error || !term) {
    return { error: "Não foi possível salvar o termo." };
  }

  const base64 = signatureDataUrl.split(",")[1];
  if (!base64) {
    return { error: "Assinatura inválida." };
  }

  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const path = `${user.id}/${patientId}/signatures/${term.id}.png`;
  await uploadPatientMedia(
    supabase,
    path,
    new Blob([bytes], { type: "image/png" }),
    "image/png",
  );

  await supabase
    .from("patient_terms")
    .update({ signature_path: path })
    .eq("id", term.id)
    .eq("user_id", user.id);

  revalidatePath(`/pacientes/${patientId}/termos`);
  return { success: "Termo assinado e registrado." };
}
