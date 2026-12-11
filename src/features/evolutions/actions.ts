"use server";

import { revalidatePath } from "next/cache";
import { saoPauloLocalToIso } from "@/features/appointments/datetime";
import { evolutionFormSchema } from "@/features/evolutions/schemas";
import { requireUser } from "@/features/patients/auth";
import {
  removePatientMedia,
  uploadPatientMedia,
} from "@/lib/supabase/storage";

export type EvolutionActionState = {
  error?: string;
  success?: string;
};

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

async function savePhoto(
  formData: FormData,
  key: "before" | "after",
  userId: string,
  patientId: string,
  evolutionId: string,
) {
  const file = formData.get(`photo_${key}`);
  if (!(file instanceof File) || file.size === 0) {
    return null;
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Cada foto deve ter no máximo 5 MB.");
  }

  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) {
    throw new Error("Use fotos JPG, PNG ou WEBP.");
  }

  const ext = file.type.split("/")[1] ?? "jpg";
  const path = `${userId}/${patientId}/evolutions/${evolutionId}/${key}.${ext}`;
  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  await uploadPatientMedia(supabase, path, file, file.type);
  return path;
}

export async function createEvolution(
  _prev: EvolutionActionState,
  formData: FormData,
): Promise<EvolutionActionState> {
  const parsed = evolutionFormSchema.safeParse({
    patient_id: formString(formData, "patient_id"),
    appointment_id: formString(formData, "appointment_id"),
    service_id: formString(formData, "service_id"),
    performed_at_local: formString(formData, "performed_at_local"),
    procedure_description: formString(formData, "procedure_description"),
    products_used: formString(formData, "products_used"),
    notes: formString(formData, "notes"),
    next_steps: formString(formData, "next_steps"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("evolutions")
    .insert({
      user_id: user.id,
      patient_id: parsed.data.patient_id,
      appointment_id: parsed.data.appointment_id,
      service_id: parsed.data.service_id,
      performed_at: saoPauloLocalToIso(parsed.data.performed_at_local),
      procedure_description: parsed.data.procedure_description,
      products_used: parsed.data.products_used,
      notes: parsed.data.notes,
      next_steps: parsed.data.next_steps,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { error: "Não foi possível salvar a evolução." };
  }

  try {
    const beforePath = await savePhoto(
      formData,
      "before",
      user.id,
      parsed.data.patient_id,
      data.id,
    );
    const afterPath = await savePhoto(
      formData,
      "after",
      user.id,
      parsed.data.patient_id,
      data.id,
    );

    const photoRows: {
      user_id: string;
      evolution_id: string;
      kind: "before" | "after";
      storage_path: string;
    }[] = [];

    if (beforePath) {
      photoRows.push({
        user_id: user.id,
        evolution_id: data.id,
        kind: "before",
        storage_path: beforePath,
      });
    }
    if (afterPath) {
      photoRows.push({
        user_id: user.id,
        evolution_id: data.id,
        kind: "after",
        storage_path: afterPath,
      });
    }

    if (photoRows.length) {
      await supabase.from("evolution_photos").insert(photoRows);
    }
  } catch (uploadError) {
    return {
      error:
        uploadError instanceof Error
          ? uploadError.message
          : "Erro ao enviar fotos.",
    };
  }

  revalidatePath(`/pacientes/${parsed.data.patient_id}/evolucao`);
  return { success: "Evolução registrada." };
}

export async function deleteEvolution(
  evolutionId: string,
  patientId: string,
): Promise<EvolutionActionState> {
  const { supabase, user } = await requireUser();
  const { data: photos } = await supabase
    .from("evolution_photos")
    .select("storage_path")
    .eq("user_id", user.id)
    .eq("evolution_id", evolutionId);

  await removePatientMedia(
    supabase,
    (photos ?? []).map((photo) => photo.storage_path),
  );

  const { error } = await supabase
    .from("evolutions")
    .delete()
    .eq("user_id", user.id)
    .eq("id", evolutionId);

  if (error) {
    return { error: "Não foi possível excluir o registro." };
  }

  revalidatePath(`/pacientes/${patientId}/evolucao`);
  return { success: "Registro excluído." };
}
