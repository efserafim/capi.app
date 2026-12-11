import { redirect } from "next/navigation";
import { ensureAccessProfile, canUseApp } from "@/features/admin/access";
import { AppShell } from "@/components/layout/app-shell";
import { createClient } from "@/lib/supabase/server";
import { createSignedMediaUrl } from "@/lib/supabase/storage";

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const access = await ensureAccessProfile(user.id, user.email);
  if (!canUseApp(access)) {
    redirect("/aguardando-liberacao");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, clinic_name, logo_path")
    .eq("id", user.id)
    .maybeSingle();

  const logoUrl = profile?.logo_path
    ? await createSignedMediaUrl(supabase, profile.logo_path, 60 * 60 * 12)
    : null;

  return (
    <AppShell
      userEmail={user.email}
      fullName={profile?.full_name ?? user.user_metadata?.full_name}
      clinicName={profile?.clinic_name}
      logoUrl={logoUrl}
      isAdmin={access.role === "admin"}
    >
      {children}
    </AppShell>
  );
}
