import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PatientPrivacyActions } from "@/features/patients/patient-privacy-actions";
import { getPatientById } from "@/features/patients/queries";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { formatCpfDisplay } from "@/lib/utils/cpf";
import { formatDate, formatDateTime } from "@/lib/utils/datetime";
import { formatPhoneDisplay } from "@/lib/utils/phone";

export const metadata: Metadata = {
  title: "Dados do paciente",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-ink-400">
        {label}
      </dt>
      <dd className="mt-1 text-sm text-ink-800 sm:text-base">{value}</dd>
    </div>
  );
}

export default async function PatientDadosPage({ params }: PageProps) {
  const { id } = await params;
  const patient = await getPatientById(id);

  if (!patient) {
    notFound();
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>Dados cadastrais</CardTitle>
        <CardDescription>
          Informações de contato e identificação.
        </CardDescription>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Nome" value={patient.name} />
          <Field label="Telefone" value={formatPhoneDisplay(patient.phone)} />
          <Field
            label="Nascimento"
            value={
              patient.birth_date ? formatDate(patient.birth_date) : "Não informado"
            }
          />
          <Field
            label="CPF"
            value={patient.cpf ? formatCpfDisplay(patient.cpf) : "Não informado"}
          />
          <Field label="E-mail" value={patient.email || "Não informado"} />
          <Field
            label="Status"
            value={patient.status === "active" ? "Ativo" : "Inativo"}
          />
          <div className="sm:col-span-2">
            <Field
              label="Endereço"
              value={patient.address || "Não informado"}
            />
          </div>
          <div className="sm:col-span-2">
            <Field
              label="Observações"
              value={patient.notes || "Sem observações"}
            />
          </div>
          <Field
            label="Cadastrado em"
            value={formatDateTime(patient.created_at)}
          />
          <Field
            label="Atualizado em"
            value={formatDateTime(patient.updated_at)}
          />
        </dl>
      </Card>

      <PatientPrivacyActions
        patientId={patient.id}
        patientName={patient.name}
        archived={Boolean(patient.archived_at)}
      />
    </div>
  );
}
