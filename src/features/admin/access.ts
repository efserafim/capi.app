import type { AccessStatus, ProfileRole } from "@/lib/supabase/types";
import {
  createServiceClient,
  getAdminEmails,
} from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type AccessProfile = {
  id: string;
  role: ProfileRole;
  access_status: AccessStatus;
  full_name: string | null;
  clinic_name: string | null;
};

/** Garante admin via CAP_ADMIN_EMAILS e devolve o perfil de acesso. */
export async function ensureAccessProfile(
  userId: string,
  email?: string | null,
) {
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role, access_status, full_name, clinic_name")
    .eq("id", userId)
    .maybeSingle();

  const adminEmails = getAdminEmails();
  const isBootstrapAdmin =
    Boolean(email) && adminEmails.includes(email!.trim().toLowerCase());

  if (isBootstrapAdmin && profile?.role !== "admin") {
    try {
      const service = createServiceClient();
      const { replaceProfileRow } = await import(
        "@/features/admin/profile-write"
      );
      await replaceProfileRow(service, userId, {
        role: "admin",
        access_status: "active",
        liberated_at: new Date().toISOString(),
      });

      return {
        id: userId,
        role: "admin" as const,
        access_status: "active" as const,
        full_name: profile?.full_name ?? null,
        clinic_name: profile?.clinic_name ?? null,
      } satisfies AccessProfile;
    } catch {
      // Service role indisponível — segue com override local
    }
  }

  if (!profile) {
    return {
      id: userId,
      role: isBootstrapAdmin ? ("admin" as const) : ("user" as const),
      access_status: isBootstrapAdmin
        ? ("active" as const)
        : ("pending" as const),
      full_name: null,
      clinic_name: null,
    };
  }

  if (isBootstrapAdmin) {
    return {
      ...profile,
      role: "admin",
      access_status: "active",
    } as AccessProfile;
  }

  return profile as AccessProfile;
}

export function canUseApp(profile: AccessProfile) {
  return profile.role === "admin" || profile.access_status === "active";
}
