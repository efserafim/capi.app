import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPatientHistory } from "@/features/patients/history-queries";
import { PatientHistoryTimeline } from "@/features/patients/patient-history-timeline";
import { getPatientById } from "@/features/patients/queries";

export const metadata: Metadata = {
  title: "Histórico",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function HistoricoPage({ params }: PageProps) {
  const { id } = await params;
  const patient = await getPatientById(id);
  if (!patient) notFound();

  const items = await getPatientHistory(id);

  return <PatientHistoryTimeline patientId={id} items={items} />;
}
