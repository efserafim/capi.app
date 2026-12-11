import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ensureAccessProfile, canUseApp } from "@/features/admin/access";
import { BrandLockup } from "@/components/brand/lion-mark";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Aguardando liberação",
};

export default async function AguardandoLiberacaoPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const profile = await ensureAccessProfile(user.id, user.email);
  if (canUseApp(profile)) {
    redirect(profile.role === "admin" ? "/admin" : "/inicio");
  }

  const blocked = profile.access_status === "blocked";

  return (
    <div className="flex min-h-dvh flex-col bg-surface px-4 py-6">
      <div className="mx-auto flex w-full max-w-lg items-center justify-between">
        <BrandLockup withMark />
        <ThemeToggle compact />
      </div>

      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center py-10">
        <Card className="space-y-4">
          <div>
            <CardTitle>
              {blocked ? "Acesso bloqueado" : "Aguardando liberação"}
            </CardTitle>
            <CardDescription>
              {blocked
                ? "Sua conta foi bloqueada. Fale com o suporte da Capi se isso for um engano."
                : "Sua conta foi criada. Assim que o uso for liberado, você acessa pacientes, agenda e o restante do painel."}
            </CardDescription>
          </div>

          <div className="rounded-2xl bg-ink-50 px-4 py-3 text-sm text-ink-600">
            <p>
              Conta:{" "}
              <span className="font-medium text-ink-800">{user.email}</span>
            </p>
            <p className="mt-1">
              Status:{" "}
              <span className="font-medium text-ink-800">
                {blocked ? "Bloqueada" : "Pendente de liberação"}
              </span>
            </p>
          </div>

          <SignOutButton />

          <p className="text-center text-sm text-ink-500">
            <Link href="/" className="font-semibold text-brand-800">
              Voltar ao site
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
