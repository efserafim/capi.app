"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/features/patients/auth";
import {
  detectSignaturePlacementFromPdf,
  mergeSignatureOntoPdf,
  type SignaturePlacement,
} from "@/features/terms/merge-signed-pdf";
import {
  downloadStorageBytes,
  fillTermBody,
} from "@/features/terms/queries";
import { formatDateTime } from "@/lib/utils/datetime";
import { uploadPatientMedia } from "@/lib/supabase/storage";

export type TermActionState = {
  error?: string;
  success?: string;
};

const MAX_PDF_BYTES = 10 * 1024 * 1024;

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

function isPdfFile(file: File) {
  return (
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf")
  );
}

function readPlacementFromForm(formData: FormData): SignaturePlacement | null {
  const page = Number(formData.get("signature_page"));
  const x = Number(formData.get("signature_x"));
  const y = Number(formData.get("signature_y"));
  const w = Number(formData.get("signature_w"));
  if (
    !Number.isFinite(page) ||
    page < 1 ||
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(w)
  ) {
    return null;
  }
  return {
    page: Math.floor(page),
    x: Math.min(1, Math.max(0, x)),
    y: Math.min(1, Math.max(0, y)),
    w: Math.min(1, Math.max(0.1, w)),
  };
}

function placementColumns(placement: SignaturePlacement | null) {
  if (!placement) {
    return {
      signature_page: null as number | null,
      signature_x: null as number | null,
      signature_y: null as number | null,
      signature_w: null as number | null,
    };
  }
  return {
    signature_page: placement.page,
    signature_x: placement.x,
    signature_y: placement.y,
    signature_w: placement.w,
  };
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

    if (existing?.source === "pdf") {
      return {
        error:
          "Este termo é PDF. Edite pelo formulário de procedimento.",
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
      })
      .eq("user_id", user.id)
      .eq("id", parsed.data.id);
    if (error) return { error: "Não foi possível salvar o modelo." };
  } else {
    if (parsed.data.type === "consent") {
      return {
        error:
          "Novos termos de procedimento devem ser PDF. Use “Novo termo de procedimento”.",
      };
    }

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

export async function saveProcedurePdfTemplate(
  _prev: TermActionState,
  formData: FormData,
): Promise<TermActionState> {
  const id = String(formData.get("id") || "").trim() || undefined;
  const title = String(formData.get("title") ?? "").trim();
  const active =
    formData.get("active") === "on" || formData.get("active") === "true";
  const file = formData.get("pdf");

  if (title.length < 3) {
    return { error: "Informe um nome com pelo menos 3 caracteres." };
  }

  const { supabase, user } = await requireUser();

  const formPlacement = readPlacementFromForm(formData);

  if (!id) {
    if (!(file instanceof File) || file.size === 0) {
      return { error: "Selecione o PDF do termo de procedimento." };
    }
    if (!isPdfFile(file)) {
      return { error: "Envie apenas arquivo PDF." };
    }
    if (file.size > MAX_PDF_BYTES) {
      return { error: "O PDF deve ter no máximo 10 MB." };
    }

    const fileBytes = new Uint8Array(await file.arrayBuffer());
    const detected =
      formPlacement ?? (await detectSignaturePlacementFromPdf(fileBytes));

    const { data: created, error } = await supabase
      .from("term_templates")
      .insert({
        user_id: user.id,
        type: "consent",
        title,
        body: null,
        source: "pdf",
        active,
        ...placementColumns(detected),
      })
      .select("id")
      .single();

    if (error || !created) {
      return { error: "Não foi possível criar o termo de procedimento." };
    }

    const path = `${user.id}/term-templates/${created.id}.pdf`;
    try {
      await uploadPatientMedia(supabase, path, file, "application/pdf");
    } catch {
      await supabase
        .from("term_templates")
        .delete()
        .eq("id", created.id)
        .eq("user_id", user.id);
      return { error: "Falha ao enviar o PDF. Tente de novo." };
    }

    await supabase
      .from("term_templates")
      .update({ pdf_path: path })
      .eq("id", created.id)
      .eq("user_id", user.id);

    revalidatePath("/configuracoes/termos");
    revalidatePath("/pacientes");
    return {
      success: detected
        ? "Termo criado. Local da assinatura detectado/salvo."
        : "Termo criado. Abra-o e clique no local da assinatura no PDF.",
    };
  }

  const { data: existing } = await supabase
    .from("term_templates")
    .select("id, pdf_path, source")
    .eq("user_id", user.id)
    .eq("id", id)
    .eq("source", "pdf")
    .maybeSingle();

  if (!existing) {
    return { error: "Modelo de procedimento não encontrado." };
  }

  let pdfPath = existing.pdf_path;
  let detected = formPlacement;

  if (file instanceof File && file.size > 0) {
    if (!isPdfFile(file)) {
      return { error: "Envie apenas arquivo PDF." };
    }
    if (file.size > MAX_PDF_BYTES) {
      return { error: "O PDF deve ter no máximo 10 MB." };
    }
    const path = `${user.id}/term-templates/${id}.pdf`;
    try {
      await uploadPatientMedia(supabase, path, file, "application/pdf");
      pdfPath = path;
      if (!detected) {
        const fileBytes = new Uint8Array(await file.arrayBuffer());
        detected = await detectSignaturePlacementFromPdf(fileBytes);
      }
    } catch {
      return { error: "Falha ao enviar o PDF. Tente de novo." };
    }
  }

  if (!pdfPath) {
    return { error: "Este modelo ainda não tem PDF. Envie o arquivo." };
  }

  const { error } = await supabase
    .from("term_templates")
    .update({
      title,
      active,
      pdf_path: pdfPath,
      type: "consent",
      source: "pdf",
      body: null,
      ...(detected ? placementColumns(detected) : {}),
    })
    .eq("user_id", user.id)
    .eq("id", id);

  if (error) return { error: "Não foi possível salvar o termo." };

  revalidatePath("/configuracoes/termos");
  revalidatePath("/pacientes");
  return { success: "Termo de procedimento atualizado." };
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

  const signatureBytes = dataUrlToBytes(signatureDataUrl);
  if (!signatureBytes) {
    return { error: "Assinatura inválida." };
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

  const isPdf = template.source === "pdf";
  if (isPdf && !template.pdf_path) {
    return { error: "Este modelo PDF está incompleto. Reenvie o arquivo." };
  }

  const filled = isPdf
    ? `Termo de procedimento em PDF: ${template.title}`
    : fillTermBody(template.body ?? "", patient);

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
  try {
    await uploadPatientMedia(
      supabase,
      signaturePath,
      new Blob([new Uint8Array(signatureBytes)], { type: "image/png" }),
      "image/png",
    );
  } catch {
    await supabase
      .from("patient_terms")
      .delete()
      .eq("id", term.id)
      .eq("user_id", user.id);
    return { error: "Falha ao salvar a assinatura." };
  }

  let signedPdfPath: string | null = null;
  if (isPdf && template.pdf_path) {
    const templateBytes = await downloadStorageBytes(template.pdf_path);
    if (!templateBytes) {
      return {
        error:
          "Não foi possível ler o PDF do modelo. Confira o arquivo em Configurações.",
      };
    }

    try {
      const placement =
        template.signature_page != null &&
        template.signature_x != null &&
        template.signature_y != null &&
        template.signature_w != null
          ? {
              page: template.signature_page,
              x: template.signature_x,
              y: template.signature_y,
              w: template.signature_w,
            }
          : null;

      const merged = await mergeSignatureOntoPdf(templateBytes, signatureBytes, {
        title: template.title,
        signedAtLabel: `Assinado em ${formatDateTime(signedAt)}`,
        placement,
      });
      signedPdfPath = `${user.id}/${patientId}/terms/${term.id}.pdf`;
      await uploadPatientMedia(
        supabase,
        signedPdfPath,
        new Blob([new Uint8Array(merged)], { type: "application/pdf" }),
        "application/pdf",
      );
    } catch {
      return {
        error: "Não foi possível gerar o PDF assinado. Tente de novo.",
      };
    }
  }

  await supabase
    .from("patient_terms")
    .update({
      signature_path: signaturePath,
      signed_pdf_path: signedPdfPath,
    })
    .eq("id", term.id)
    .eq("user_id", user.id);

  revalidatePath(`/pacientes/${patientId}/termos`);
  return { success: "Termo assinado e registrado." };
}
