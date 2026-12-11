import type { Metadata } from "next";
import { InicioDashboard } from "@/features/dashboard/inicio-dashboard";
import { getDashboardData } from "@/features/dashboard/queries";
import { requireUser } from "@/features/patients/auth";
import { DEFAULT_WHATSAPP_TEMPLATE } from "@/features/reminders/template";
import { createSignedMediaUrl } from "@/lib/supabase/storage";
import { formatLocalDateLabel, nowInSaoPaulo } from "@/lib/utils/datetime";

export const metadata: Metadata = {
  title: "Visão geral",
};

export default async function InicioPage() {
  const [dashboard, { supabase, user }] = await Promise.all([
    getDashboardData(),
    requireUser(),
  ]);

  const [{ data: settings }, { data: profile }] = await Promise.all([
    supabase
      .from("app_settings")
      .select("whatsapp_reminder_template")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("profiles")
      .select("full_name, clinic_name, logo_path, banner_path")
      .eq("id", user.id)
      .maybeSingle(),
  ]);

  const fullName =
    profile?.full_name ??
    (typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : null);
  const firstName = fullName?.trim().split(/\s+/)[0] || "Profissional";

  const [logoUrl, bannerUrl] = await Promise.all([
    profile?.logo_path
      ? createSignedMediaUrl(supabase, profile.logo_path)
      : Promise.resolve(null),
    profile?.banner_path
      ? createSignedMediaUrl(supabase, profile.banner_path)
      : Promise.resolve(null),
  ]);

  return (
    <InicioDashboard
      firstName={firstName}
      todayLabel={formatLocalDateLabel(nowInSaoPaulo()).toUpperCase()}
      logoUrl={logoUrl}
      bannerUrl={bannerUrl}
      clinicName={profile?.clinic_name}
      todayAppointments={dashboard.todayAppointments}
      tomorrowReminders={dashboard.tomorrowReminders}
      recentAppointments={dashboard.recentAppointments}
      birthdays={dashboard.birthdays}
      weekRevenue={dashboard.weekRevenue}
      kpis={dashboard.kpis}
      reminderTemplate={
        settings?.whatsapp_reminder_template ?? DEFAULT_WHATSAPP_TEMPLATE
      }
    />
  );
}
