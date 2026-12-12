import type { Metadata } from "next";
import Link from "next/link";
import { ReminderSettingsForm } from "@/features/reminders/reminder-settings-form";
import { DEFAULT_WHATSAPP_TEMPLATE } from "@/features/reminders/template";
import { requireUser } from "@/features/patients/auth";
import { ClinicProfileForm } from "@/features/profile/clinic-profile-form";
import { SeedButton } from "@/features/seed/seed-button";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { createSignedMediaUrl } from "@/lib/supabase/storage";

export const metadata: Metadata = {
  title: "Configurações",
};

export default async function ConfiguracoesPage() {
  const { supabase, user } = await requireUser();
  const [{ data: settings }, { data: profile }] = await Promise.all([
    supabase
      .from("app_settings")
      .select("whatsapp_reminder_template")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("profiles")
      .select(
        "full_name, clinic_name, phone, logo_path, banner_path, professional_title, professional_registry",
      )
      .eq("id", user.id)
      .maybeSingle(),
  ]);

  const [logoUrl, bannerUrl] = await Promise.all([
    profile?.logo_path
      ? createSignedMediaUrl(supabase, profile.logo_path)
      : Promise.resolve(null),
    profile?.banner_path
      ? createSignedMediaUrl(supabase, profile.banner_path)
      : Promise.resolve(null),
  ]);

  const fullName =
    profile?.full_name ??
    (typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : "");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Configurações"
        description="Perfil do estúdio, lembrete WhatsApp, termos e dados de exemplo."
      />

      <Card className="space-y-4">
        <div>
          <CardTitle>Perfil do estúdio</CardTitle>
          <CardDescription>
            Nome, logo (no lugar da capivara) e banner do Início.
          </CardDescription>
        </div>
        <ClinicProfileForm
          fullName={fullName}
          clinicName={profile?.clinic_name ?? ""}
          phone={profile?.phone ?? ""}
          professionalTitle={profile?.professional_title ?? ""}
          professionalRegistry={profile?.professional_registry ?? ""}
          logoUrl={logoUrl}
          bannerUrl={bannerUrl}
        />
        <Link
          href="/nova-senha"
          className="inline-flex h-11 items-center text-sm font-semibold text-brand-800"
        >
          Alterar senha →
        </Link>
      </Card>

      <Card className="space-y-4">
        <div>
          <CardTitle>Lembrete WhatsApp</CardTitle>
          <CardDescription>
            Envio manual pelo app. A arquitetura já prevê troca futura por API
            automática.
          </CardDescription>
        </div>
        <ReminderSettingsForm
          template={
            settings?.whatsapp_reminder_template ?? DEFAULT_WHATSAPP_TEMPLATE
          }
        />
      </Card>

      <Card>
        <CardTitle>Termos</CardTitle>
        <CardDescription>
          Crie e edite modelos de procedimento, uso de imagem e LGPD.
        </CardDescription>
        <Link
          href="/configuracoes/termos"
          className="mt-4 inline-flex h-11 items-center font-semibold text-brand-800"
        >
          Gerenciar termos →
        </Link>
      </Card>

      <Card className="space-y-3">
        <CardTitle>Dados de exemplo</CardTitle>
        <CardDescription>
          Cria 3 pacientes, serviços e agendamentos para testar o fluxo. Só
          funciona se a conta ainda não tiver pacientes.
        </CardDescription>
        <SeedButton />
      </Card>
    </div>
  );
}
