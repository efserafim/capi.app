import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { canUseApp, ensureAccessProfile } from "@/features/admin/access";
import { LandingPage } from "@/features/marketing/landing-page";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "capi. · Gestão de Estética",
  description:
    "Mais tempo para cuidar. Organize agenda, pacientes e financeiro do seu estúdio de estética — com a calma da Capi.",
  openGraph: {
    title: "capi. · Gestão de Estética",
    description:
      "Mais tempo para cuidar. Organize agenda, pacientes e financeiro do seu estúdio — com a calma da Capi.",
  },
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
