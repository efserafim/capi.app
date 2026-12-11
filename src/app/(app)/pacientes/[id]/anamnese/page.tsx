import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnamnesisForm } from "@/features/patients/anamnesis-form";
import {
  getAnamnesisByPatientId,
  getPatientById,
} from "@/features/patients/queries";

export const metadata: Metadata = {
  title: "Anamnese",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AnamnesePage({ params }: PageProps) {
  const { id } = await params;
  const patient = await getPatientById(id);
  if (!patient) {
    notFound();
  }

  const { record, answers } = await getAnamnesisByPatientId(id);

  return (
    <AnamnesisForm
      patientId={id}
      answers={answers}
      updatedAt={record?.updated_at}
    />
  );
}
