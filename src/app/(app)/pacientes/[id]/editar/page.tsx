import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PatientForm } from "@/features/patients/patient-form";
import { getPatientById } from "@/features/patients/queries";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Editar paciente",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditarPacientePage({ params }: PageProps) {
  const { id } = await params;
  const patient = await getPatientById(id);

  if (!patient) {
    notFound();
  }

  return (
    <Card>
      <h2 className="mb-4 text-lg font-semibold text-ink-900">Editar dados</h2>
      <PatientForm patient={patient} />
    </Card>
  );
}
