import { createServiceClient } from "@/lib/supabase/admin";
import type { AccessStatus, ProfileRole } from "@/lib/supabase/types";

export type AdminAccountRow = {
  id: string;
  email: string;
  emailConfirmed: boolean;
  fullName: string | null;
  clinicName: string | null;
  phone: string | null;
  role: ProfileRole;
  accessStatus: AccessStatus;
  accessNote: string | null;
  liberatedAt: string | null;
  createdAt: string;
  lastSignInAt: string | null;
  patientCount: number;
};

export type PlatformOverview = {
  totalAccounts: number;
  pending: number;
  active: number;
  blocked: number;
  verifiedEmails: number;
  totalPatients: number;
};

export async function listPlatformAccounts(): Promise<AdminAccountRow[]> {
  const service = createServiceClient();

  const [
    { data: authData, error: authError },
    { data: profiles, error: profileError },
    { data: patients, error: patientsError },
  ] = await Promise.all([
    service.auth.admin.listUsers({ page: 1, perPage: 200 }),
    service
      .from("profiles")
      .select(
        "id, full_name, clinic_name, phone, role, access_status, access_note, liberated_at, created_at",
      )
      .order("created_at", { ascending: false }),
    service.from("patients").select("user_id"),
  ]);

  if (authError) {
    throw new Error("Não foi possível listar usuários do Auth.");
  }
  if (profileError) {
    throw new Error("Não foi possível listar perfis.");
  }
  if (patientsError) {
    throw new Error("Não foi possível listar pacientes das contas.");
  }

  const profileMap = new Map((profiles ?? []).map((row) => [row.id, row]));
  const patientCountMap = new Map<string, number>();
  for (const row of patients ?? []) {
    patientCountMap.set(
      row.user_id,
      (patientCountMap.get(row.user_id) ?? 0) + 1,
    );
  }

  return (authData.users ?? [])
    .map((user) => {
      const profile = profileMap.get(user.id);
      return {
        id: user.id,
        email: user.email ?? "",
        emailConfirmed: Boolean(user.email_confirmed_at),
        fullName:
          profile?.full_name ??
          (typeof user.user_metadata?.full_name === "string"
            ? user.user_metadata.full_name
            : null),
        clinicName: profile?.clinic_name ?? null,
        phone: profile?.phone ?? null,
        role: (profile?.role ?? "user") as ProfileRole,
        accessStatus: (profile?.access_status ?? "pending") as AccessStatus,
        accessNote: profile?.access_note ?? null,
        liberatedAt: profile?.liberated_at ?? null,
        createdAt: profile?.created_at ?? user.created_at,
        lastSignInAt: user.last_sign_in_at ?? null,
        patientCount: patientCountMap.get(user.id) ?? 0,
      };
    })
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
}

export async function getPlatformOverview(): Promise<PlatformOverview> {
  const accounts = await listPlatformAccounts();
  return {
    totalAccounts: accounts.length,
    pending: accounts.filter((item) => item.accessStatus === "pending").length,
    active: accounts.filter((item) => item.accessStatus === "active").length,
    blocked: accounts.filter((item) => item.accessStatus === "blocked").length,
    verifiedEmails: accounts.filter((item) => item.emailConfirmed).length,
    totalPatients: accounts.reduce((sum, item) => sum + item.patientCount, 0),
  };
}

export type AccountDetail = AdminAccountRow & {
  appointmentCount: number;
  completedCount: number;
  serviceCount: number;
  revenueCents: number;
};

export async function getAccountDetail(
  userId: string,
): Promise<AccountDetail | null> {
  const accounts = await listPlatformAccounts();
  const account = accounts.find((item) => item.id === userId);
  if (!account) return null;

  const service = createServiceClient();
  const [
    { count: appointmentCount },
    { count: completedCount },
    { count: serviceCount },
    { data: completedRows },
  ] = await Promise.all([
    service
      .from("appointments")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    service
      .from("appointments")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("status", "completed"),
    service
      .from("services")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    service
      .from("appointments")
      .select("charged_cents")
      .eq("user_id", userId)
      .eq("status", "completed"),
  ]);

  const revenueCents = (completedRows ?? []).reduce(
    (sum, row) => sum + (row.charged_cents ?? 0),
    0,
  );

  return {
    ...account,
    appointmentCount: appointmentCount ?? 0,
    completedCount: completedCount ?? 0,
    serviceCount: serviceCount ?? 0,
    revenueCents,
  };
}
