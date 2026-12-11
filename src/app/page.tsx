import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { canUseApp, ensureAccessProfile } from "@/features/admin/access";
import { LandingPage } from "@/features/marketing/landing-page";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Capi · Gestão de Estética",
  description:
    "Organize agendamentos, fichas de pacientes e recebimentos em um só lugar — com a calma da Capi.",
};

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const profile = await ensureAccessProfile(user.id, user.email);
    // Conta pendente/bloqueada pode ver o site; só quem já usa o painel vai pro app
    if (canUseApp(profile)) {
      redirect(profile.role === "admin" ? "/admin" : "/inicio");
    }
  }

  return <LandingPage />;
}
