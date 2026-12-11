import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PatientForm } from "@/features/patients/patient-form";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Novo paciente",
};

export default function NovoPacientePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/pacientes"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Pacientes
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink-900">
          Novo paciente
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          Preencha os dados principais. A anamnese fica no perfil.
        </p>
      </div>

      <Card>
        <PatientForm />
      </Card>
    </div>
  );
}
