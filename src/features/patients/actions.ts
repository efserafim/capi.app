"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  emptyAnamnesisAnswers,
  normalizeAnamnesisAnswers,
} from "@/features/patients/anamnesis";
import { requireUser } from "@/features/patients/auth";
import { exportPatientBundle } from "@/features/patients/queries";
import {
  anamnesisFormSchema,
  patientFormSchema,
  patientIdSchema,
} from "@/features/patients/schemas";

export type ActionState = {
  error?: string;
  success?: string;
};

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function createPatient(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = patientFormSchema.safeParse({
    name: formString(formData, "name"),
    phone: formString(formData, "phone"),
    birth_date: formString(formData, "birth_date"),
    cpf: formString(formData, "cpf"),
    email: formString(formData, "email"),
    address: formString(formData, "address"),
    notes: formString(formData, "notes"),
    status: formString(formData, "status") || "active",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("patients")
    .insert({
      user_id: user.id,
      ...parsed.data,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { error: "Não foi possível cadastrar o paciente." };
  }

  await supabase.from("anamneses").insert({
    user_id: user.id,
    patient_id: data.id,
    answers: emptyAnamnesisAnswers(),
  });

  revalidatePath("/pacientes");
  redirect(`/pacientes/${data.id}`);
}

export async function updatePatient(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const patientId = formString(formData, "patientId");
  const idParsed = patientIdSchema.safeParse({ patientId });
  if (!idParsed.success) {
    return { error: "Paciente inválido" };
  }

  const parsed = patientFormSchema.safeParse({
    name: formString(formData, "name"),
    phone: formString(formData, "phone"),
    birth_date: formString(formData, "birth_date"),
    cpf: formString(formData, "cpf"),
    email: formString(formData, "email"),
    address: formString(formData, "address"),
    notes: formString(formData, "notes"),
    status: formString(formData, "status") || "active",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("patients")
    .update(parsed.data)
    .eq("user_id", user.id)
    .eq("id", patientId);

  if (error) {
    return { error: "Não foi possível salvar as alterações." };
  }

  revalidatePath("/pacientes");
  revalidatePath(`/pacientes/${patientId}`);
  return { success: "Dados atualizados." };
}

export async function saveAnamnesis(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const patientId = formString(formData, "patientId");
  const answers: Record<string, string> = {};

  for (const [key, value] of formData.entries()) {
    if (key.startsWith("answer_") && typeof value === "string") {
      answers[key.replace("answer_", "")] = value;
    }
  }

  const parsed = anamnesisFormSchema.safeParse({
    patientId,
    answers: normalizeAnamnesisAnswers(answers),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const { supabase, user } = await requireUser();
  const { data: existing } = await supabase
    .from("anamneses")
    .select("id")
    .eq("user_id", user.id)
    .eq("patient_id", patientId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("anamneses")
      .update({ answers: parsed.data.answers })
      .eq("id", existing.id)
      .eq("user_id", user.id);

    if (error) {
      return { error: "Não foi possível salvar a anamnese." };
    }
  } else {
    const { error } = await supabase.from("anamneses").insert({
      user_id: user.id,
      patient_id: patientId,
      answers: parsed.data.answers,
    });

    if (error) {
      return { error: "Não foi possível salvar a anamnese." };
    }
  }

  revalidatePath(`/pacientes/${patientId}`);
  return { success: "Anamnese salva." };
}

export async function archivePatient(patientId: string): Promise<ActionState> {
  const parsed = patientIdSchema.safeParse({ patientId });
  if (!parsed.success) {
    return { error: "Paciente inválido" };
  }

  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("patients")
    .update({
      archived_at: new Date().toISOString(),
      status: "inactive",
    })
    .eq("user_id", user.id)
    .eq("id", patientId);

  if (error) {
    return { error: "Não foi possível arquivar o paciente." };
  }

  revalidatePath("/pacientes");
  revalidatePath(`/pacientes/${patientId}`);
  redirect("/pacientes");
}

export async function restorePatient(patientId: string): Promise<ActionState> {
  const parsed = patientIdSchema.safeParse({ patientId });
  if (!parsed.success) {
    return { error: "Paciente inválido" };
  }

  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("patients")
    .update({
      archived_at: null,
      status: "active",
    })
    .eq("user_id", user.id)
    .eq("id", patientId);

  if (error) {
    return { error: "Não foi possível restaurar o paciente." };
  }

  revalidatePath("/pacientes");
  revalidatePath(`/pacientes/${patientId}`);
  return { success: "Paciente restaurado." };
}

export async function permanentlyDeletePatient(
  patientId: string,
): Promise<ActionState> {
  const parsed = patientIdSchema.safeParse({ patientId });
  if (!parsed.success) {
    return { error: "Paciente inválido" };
  }

  const { supabase, user } = await requireUser();

  // Agendamentos usam ON DELETE RESTRICT — remover antes do paciente
  const { error: appointmentsError } = await supabase
    .from("appointments")
    .delete()
    .eq("user_id", user.id)
    .eq("patient_id", patientId);

  if (appointmentsError) {
    return { error: "Não foi possível excluir os agendamentos do paciente." };
  }

  const folder = `${user.id}/${patientId}`;
  const { data: files } = await supabase.storage
    .from("patient-media")
    .list(folder, { limit: 1000 });

  if (files && files.length > 0) {
    await supabase.storage
      .from("patient-media")
      .remove(files.map((file) => `${folder}/${file.name}`));
  }

  const { error } = await supabase
    .from("patients")
    .delete()
    .eq("user_id", user.id)
    .eq("id", patientId);

  if (error) {
    return { error: "Não foi possível excluir definitivamente o paciente." };
  }

  revalidatePath("/pacientes");
  redirect("/pacientes");
}

export async function getPatientExportJson(patientId: string) {
  const parsed = patientIdSchema.safeParse({ patientId });
  if (!parsed.success) {
    throw new Error("Paciente inválido");
  }

  return exportPatientBundle(patientId);
}
