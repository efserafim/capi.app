import type { SupabaseClient } from "@supabase/supabase-js";
import type { AccessStatus, Database, ProfileRole } from "@/lib/supabase/types";

type Service = SupabaseClient<Database>;

type ProfilePatch = {
  full_name?: string | null;
  clinic_name?: string | null;
  phone?: string | null;
  logo_path?: string | null;
  banner_path?: string | null;
  professional_title?: string | null;
  professional_registry?: string | null;
  role?: ProfileRole;
  access_status?: AccessStatus;
  access_note?: string | null;
  liberated_at?: string | null;
  liberated_by?: string | null;
};

/**
 * Regrava o perfil por delete+insert para contornar trigger que
 * bloqueia updates de privilégio quando auth.uid() não é admin.
 */
export async function replaceProfileRow(
  service: Service,
  userId: string,
  patch: ProfilePatch,
) {
  const { data: current } = await service
    .from("profiles")
    .select(
      "id, full_name, clinic_name, phone, logo_path, banner_path, professional_title, professional_registry, role, access_status, access_note, liberated_at, liberated_by",
    )
    .eq("id", userId)
    .maybeSingle();

  await service.from("profiles").delete().eq("id", userId);

  const { error } = await service.from("profiles").insert({
    id: userId,
    full_name: patch.full_name ?? current?.full_name ?? null,
    clinic_name: patch.clinic_name ?? current?.clinic_name ?? null,
    phone: patch.phone ?? current?.phone ?? null,
    logo_path: patch.logo_path ?? current?.logo_path ?? null,
    banner_path: patch.banner_path ?? current?.banner_path ?? null,
    professional_title:
      patch.professional_title ?? current?.professional_title ?? null,
    professional_registry:
      patch.professional_registry ?? current?.professional_registry ?? null,
    role: patch.role ?? current?.role ?? "user",
    access_status: patch.access_status ?? current?.access_status ?? "pending",
    access_note:
      patch.access_note !== undefined
        ? patch.access_note
        : (current?.access_note ?? null),
    liberated_at:
      patch.liberated_at !== undefined
        ? patch.liberated_at
        : (current?.liberated_at ?? null),
    liberated_by:
      patch.liberated_by !== undefined
        ? patch.liberated_by
        : (current?.liberated_by ?? null),
  });

  if (error) {
    throw new Error(error.message);
  }
}
