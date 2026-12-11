import { redirect } from "next/navigation";
import { ensureAccessProfile } from "@/features/admin/access";
import { getAdminEmails } from "@/lib/admin-emails";
import { createClient } from "@/lib/supabase/server";

export async function requirePlatformAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/admin");
  }

  const profile = await ensureAccessProfile(user.id, user.email);
  const email = user.email?.trim().toLowerCase() ?? "";
  const isEnvAdmin = getAdminEmails().includes(email);

  if (profile.role !== "admin" && !isEnvAdmin) {
    redirect("/inicio");
  }

  return {
    supabase,
    user: user!,
    admin: user!,
    profile: {
      ...profile,
      role: "admin" as const,
      access_status: "active" as const,
    },
  };
}
