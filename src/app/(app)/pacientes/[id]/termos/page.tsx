import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/features/patients/auth";
import { getPatientById } from "@/features/patients/queries";
import {
  ensureDefaultTermTemplates,
  listPatientTerms,
} from "@/features/terms/queries";
import { TermsPanel } from "@/features/terms/terms-panel";
import { createSignedMediaUrl } from "@/lib/supabase/storage";

export const metadata: Metadata = {
  title: "Termos",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function TermosPage({ params }: PageProps) {
  const { id } = await params;
  const { supabase, user } = await requireUser();
  const patient = await getPatientById(id);
  if (!patient) notFound();

  const [templates, terms, { data: profile }] = await Promise.all([
    ensureDefaultTermTemplates(),
    listPatientTerms(id),
    supabase
      .from("profiles")
      .select("clinic_name, phone, logo_path")
      .eq("id", user.id)
      .maybeSingle(),
  ]);

  const logoUrl = profile?.logo_path
    ? await createSignedMediaUrl(supabase, profile.logo_path)
    : null;

  return (
    <TermsPanel
      patientId={patient.id}
      patientName={patient.name}
      templates={templates}
      terms={terms}
      clinicName={profile?.clinic_name}
      clinicPhone={profile?.phone}
      logoUrl={logoUrl}
    />
  );
}
