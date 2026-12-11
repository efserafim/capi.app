import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EvolutionTimeline } from "@/features/evolutions/evolution-timeline";
import { listEvolutionsByPatient } from "@/features/evolutions/queries";
import { getPatientById } from "@/features/patients/queries";
import { listServices } from "@/features/services/queries";

export const metadata: Metadata = {
  title: "Evolução",
};

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ appointmentId?: string }>;
};

export default async function EvolucaoPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { appointmentId } = await searchParams;
  const patient = await getPatientById(id);
  if (!patient) notFound();

  const [evolutions, services] = await Promise.all([
    listEvolutionsByPatient(id),
    listServices(),
  ]);

  return (
    <EvolutionTimeline
      patientId={id}
      evolutions={evolutions}
      services={services}
      appointmentId={appointmentId}
    />
  );
}
