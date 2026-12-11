import { notFound } from "next/navigation";
import { PatientHeader } from "@/features/patients/patient-header";
import { PatientTabs } from "@/features/patients/patient-tabs";
import { getPatientById } from "@/features/patients/queries";

type LayoutProps = {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
};

export default async function PatientLayout({ children, params }: LayoutProps) {
  const { id } = await params;
  const patient = await getPatientById(id);

  if (!patient) {
    notFound();
  }

  return (
    <div className="space-y-5">
      <PatientHeader patient={patient} />
      <PatientTabs patientId={patient.id} />
      {children}
    </div>
  );
}
