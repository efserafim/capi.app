import { requireUser } from "@/features/patients/auth";
import type { Tables } from "@/lib/supabase/types";

export type Appointment = Tables<"appointments">;

export type AppointmentWithRelations = Appointment & {
  patients: Pick<Tables<"patients">, "id" | "name" | "phone"> | null;
  services: Pick<
    Tables<"services">,
    "id" | "name" | "price_cents" | "duration_minutes"
  > | null;
};

export async function listAppointmentsInRange(
  startIso: string,
  endIso: string,
): Promise<AppointmentWithRelations[]> {
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("appointments")
    .select(
      "*, patients(id, name, phone), services(id, name, price_cents, duration_minutes)",
    )
    .eq("user_id", user.id)
    .gte("starts_at", startIso)
    .lt("starts_at", endIso)
    .order("starts_at", { ascending: true });

  if (error) {
    throw new Error("Não foi possível carregar a agenda.");
  }

  return (data ?? []) as AppointmentWithRelations[];
}

export async function getAppointmentById(
  id: string,
): Promise<AppointmentWithRelations | null> {
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("appointments")
    .select(
      "*, patients(id, name, phone), services(id, name, price_cents, duration_minutes)",
    )
    .eq("user_id", user.id)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error("Não foi possível carregar o agendamento.");
  }

  return data as AppointmentWithRelations | null;
}

export async function listAppointmentsByPatient(
  patientId: string,
): Promise<AppointmentWithRelations[]> {
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("appointments")
    .select(
      "*, patients(id, name, phone), services(id, name, price_cents, duration_minutes)",
    )
    .eq("user_id", user.id)
    .eq("patient_id", patientId)
    .order("starts_at", { ascending: false });

  if (error) {
    throw new Error("Não foi possível carregar os agendamentos.");
  }

  return (data ?? []) as AppointmentWithRelations[];
}

export async function hasScheduleConflict(input: {
  startsAt: string;
  endsAt: string;
  excludeId?: string;
}): Promise<boolean> {
  const { supabase, user } = await requireUser();
  let query = supabase
    .from("appointments")
    .select("id")
    .eq("user_id", user.id)
    .neq("status", "cancelled")
    .lt("starts_at", input.endsAt)
    .gt("ends_at", input.startsAt)
    .limit(1);

  if (input.excludeId) {
    query = query.neq("id", input.excludeId);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error("Não foi possível verificar conflitos.");
  }

  return (data?.length ?? 0) > 0;
}
