import { requireUser } from "@/features/patients/auth";
import {
  normalizeAnamnesisAnswers,
  type AnamnesisAnswers,
} from "@/features/patients/anamnesis";
import type { Tables } from "@/lib/supabase/types";
import { digitsOnly } from "@/lib/utils/phone";

export type Patient = Tables<"patients">;
export type Anamnese = Tables<"anamneses">;

export const PATIENTS_PAGE_SIZE = 12;

export type PatientListResult = {
  patients: Patient[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export async function listPatients(options: {
  query?: string;
  page?: number;
  status?: "active" | "inactive" | "all";
  includeArchived?: boolean;
}): Promise<PatientListResult> {
  const { supabase, user } = await requireUser();
  const page = Math.max(1, options.page ?? 1);
  const pageSize = PATIENTS_PAGE_SIZE;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const rawQuery = options.query?.trim() ?? "";
  const safeQuery = rawQuery.replace(/[%_,()]/g, " ").trim();

  let request = supabase
    .from("patients")
    .select("*", { count: "exact" })
    .eq("user_id", user.id)
    .order("name", { ascending: true })
    .range(from, to);

  if (!options.includeArchived) {
    request = request.is("archived_at", null);
  }

  if (options.status && options.status !== "all") {
    request = request.eq("status", options.status);
  }

  if (safeQuery) {
    const phoneDigits = digitsOnly(safeQuery);
    if (phoneDigits.length >= 3) {
      request = request.or(
        `name.ilike.%${safeQuery}%,phone.ilike.%${phoneDigits}%`,
      );
    } else {
      request = request.ilike("name", `%${safeQuery}%`);
    }
  }

  const { data, error, count } = await request;
  if (error) {
    throw new Error("Não foi possível carregar os pacientes.");
  }

  const total = count ?? 0;
  return {
    patients: data ?? [],
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function listActivePatientsForSelect(): Promise<Patient[]> {
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("patients")
    .select("*")
    .eq("user_id", user.id)
    .is("archived_at", null)
    .eq("status", "active")
    .order("name", { ascending: true })
    .limit(500);

  if (error) {
    throw new Error("Não foi possível carregar as pacientes.");
  }

  return data ?? [];
}

export async function getPatientById(id: string): Promise<Patient | null> {
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("patients")
    .select("*")
    .eq("user_id", user.id)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error("Não foi possível carregar o paciente.");
  }

  return data;
}

export async function getAnamnesisByPatientId(
  patientId: string,
): Promise<{ record: Anamnese | null; answers: AnamnesisAnswers }> {
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("anamneses")
    .select("*")
    .eq("user_id", user.id)
    .eq("patient_id", patientId)
    .maybeSingle();

  if (error) {
    throw new Error("Não foi possível carregar a anamnese.");
  }

  return {
    record: data,
    answers: normalizeAnamnesisAnswers(data?.answers),
  };
}

export async function exportPatientBundle(patientId: string) {
  const { supabase, user } = await requireUser();

  const patient = await getPatientById(patientId);
  if (!patient) {
    throw new Error("Paciente não encontrado.");
  }

  const [
    anamnesis,
    evolutions,
    terms,
    appointments,
  ] = await Promise.all([
    supabase
      .from("anamneses")
      .select("*")
      .eq("user_id", user.id)
      .eq("patient_id", patientId),
    supabase
      .from("evolutions")
      .select("*")
      .eq("user_id", user.id)
      .eq("patient_id", patientId)
      .order("performed_at", { ascending: false }),
    supabase
      .from("patient_terms")
      .select("*")
      .eq("user_id", user.id)
      .eq("patient_id", patientId)
      .order("created_at", { ascending: false }),
    supabase
      .from("appointments")
      .select("*")
      .eq("user_id", user.id)
      .eq("patient_id", patientId)
      .order("starts_at", { ascending: false }),
  ]);

  return {
    exported_at: new Date().toISOString(),
    patient,
    anamneses: anamnesis.data ?? [],
    evolutions: evolutions.data ?? [],
    terms: terms.data ?? [],
    appointments: appointments.data ?? [],
  };
}
