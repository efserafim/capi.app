"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  addMinutesIso,
  saoPauloLocalToIso,
} from "@/features/appointments/datetime";
import {
  appointmentFormSchema,
  appointmentStatusSchema,
  completeAppointmentSchema,
} from "@/features/appointments/schemas";
import { hasScheduleConflict } from "@/features/appointments/queries";
import { requireUser } from "@/features/patients/auth";
import { parseCurrencyToCents } from "@/lib/utils/currency";

export type AppointmentActionState = {
  error?: string;
  success?: string;
  offerEvolution?: { patientId: string; appointmentId: string };
};

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function revalidateAgenda(patientId?: string) {
  revalidatePath("/agenda");
  revalidatePath("/inicio");
  revalidatePath("/resumo");
  if (patientId) {
    revalidatePath(`/pacientes/${patientId}`);
    revalidatePath(`/pacientes/${patientId}/agendamentos`);
  }
}

export async function createAppointment(
  _prev: AppointmentActionState,
  formData: FormData,
): Promise<AppointmentActionState> {
  const parsed = appointmentFormSchema.safeParse({
    patient_id: formString(formData, "patient_id"),
    service_id: formString(formData, "service_id"),
    starts_at_local: formString(formData, "starts_at_local"),
    notes: formString(formData, "notes"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const { supabase, user } = await requireUser();
  const { data: service } = await supabase
    .from("services")
    .select("id, duration_minutes")
    .eq("user_id", user.id)
    .eq("id", parsed.data.service_id)
    .maybeSingle();

  if (!service) {
    return { error: "Serviço não encontrado." };
  }

  const startsAt = saoPauloLocalToIso(parsed.data.starts_at_local);
  const endsAt = addMinutesIso(startsAt, service.duration_minutes);

  if (
    await hasScheduleConflict({
      startsAt,
      endsAt,
    })
  ) {
    return { error: "Conflito de horário com outro agendamento." };
  }

  const { error } = await supabase.from("appointments").insert({
    user_id: user.id,
    patient_id: parsed.data.patient_id,
    service_id: parsed.data.service_id,
    starts_at: startsAt,
    ends_at: endsAt,
    notes: parsed.data.notes,
    status: "scheduled",
  });

  if (error) {
    return { error: "Não foi possível criar o agendamento." };
  }

  revalidateAgenda(parsed.data.patient_id);
  redirect("/agenda");
}

export async function updateAppointment(
  _prev: AppointmentActionState,
  formData: FormData,
): Promise<AppointmentActionState> {
  const id = formString(formData, "id");
  if (!id) {
    return { error: "Agendamento inválido" };
  }

  const parsed = appointmentFormSchema.safeParse({
    patient_id: formString(formData, "patient_id"),
    service_id: formString(formData, "service_id"),
    starts_at_local: formString(formData, "starts_at_local"),
    notes: formString(formData, "notes"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const { supabase, user } = await requireUser();
  const { data: service } = await supabase
    .from("services")
    .select("id, duration_minutes")
    .eq("user_id", user.id)
    .eq("id", parsed.data.service_id)
    .maybeSingle();

  if (!service) {
    return { error: "Serviço não encontrado." };
  }

  const startsAt = saoPauloLocalToIso(parsed.data.starts_at_local);
  const endsAt = addMinutesIso(startsAt, service.duration_minutes);

  if (
    await hasScheduleConflict({
      startsAt,
      endsAt,
      excludeId: id,
    })
  ) {
    return { error: "Conflito de horário com outro agendamento." };
  }

  const { error } = await supabase
    .from("appointments")
    .update({
      patient_id: parsed.data.patient_id,
      service_id: parsed.data.service_id,
      starts_at: startsAt,
      ends_at: endsAt,
      notes: parsed.data.notes,
    })
    .eq("user_id", user.id)
    .eq("id", id);

  if (error) {
    return { error: "Não foi possível atualizar o agendamento." };
  }

  revalidateAgenda(parsed.data.patient_id);
  return { success: "Agendamento atualizado." };
}

export async function setAppointmentStatus(
  id: string,
  status: "cancelled" | "no_show" | "scheduled",
): Promise<AppointmentActionState> {
  const parsed = appointmentStatusSchema.safeParse(status);
  if (!parsed.success) {
    return { error: "Status inválido" };
  }

  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("appointments")
    .update({ status: parsed.data })
    .eq("user_id", user.id)
    .eq("id", id)
    .select("patient_id")
    .maybeSingle();

  if (error) {
    return { error: "Não foi possível alterar o status." };
  }

  revalidateAgenda(data?.patient_id);
  return { success: "Status atualizado." };
}

export async function completeAppointment(
  _prev: AppointmentActionState,
  formData: FormData,
): Promise<AppointmentActionState> {
  const chargedRaw = formString(formData, "charged");
  const charged_cents = chargedRaw.includes(",")
    ? parseCurrencyToCents(chargedRaw)
    : Number(chargedRaw);

  const parsed = completeAppointmentSchema.safeParse({
    appointment_id: formString(formData, "appointment_id"),
    charged_cents,
    payment_method: formString(formData, "payment_method"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("appointments")
    .update({
      status: "completed",
      charged_cents: parsed.data.charged_cents,
      payment_method: parsed.data.payment_method,
    })
    .eq("user_id", user.id)
    .eq("id", parsed.data.appointment_id)
    .select("patient_id, id")
    .maybeSingle();

  if (error || !data) {
    return { error: "Não foi possível concluir o atendimento." };
  }

  revalidateAgenda(data.patient_id);
  return {
    success: "Atendimento concluído.",
    offerEvolution: {
      patientId: data.patient_id,
      appointmentId: data.id,
    },
  };
}
