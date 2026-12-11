import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { PatientsList } from "@/features/patients/patients-list";
import { PatientsToolbar } from "@/features/patients/patients-toolbar";
import { listPatients } from "@/features/patients/queries";

export const metadata: Metadata = {
  title: "Pacientes",
};

type PacientesPageProps = {
  searchParams: Promise<{ q?: string; page?: string; status?: string }>;
};

export default async function PacientesPage({
  searchParams,
}: PacientesPageProps) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const page = Number(params.page ?? "1") || 1;
  const statusParam = params.status ?? "active";
  const status =
    statusParam === "inactive" || statusParam === "all"
      ? statusParam
      : "active";

  const result = await listPatients({
    query,
    page,
    status,
    includeArchived: status === "all",
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pacientes"
        description="Fichas, histórico clínico e contato das suas clientes."
        action={
          <Link
            href="/pacientes/novo"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-brand-700 px-4 font-semibold text-white shadow-[0_10px_24px_rgba(163,78,64,0.22)] hover:bg-brand-800"
          >
            <Plus className="h-5 w-5" />
            Novo paciente
          </Link>
        }
      />

      <Suspense fallback={<div className="h-12 animate-pulse rounded-2xl bg-card/70" />}>
        <PatientsToolbar
          key={`${query}-${status}`}
          initialQuery={query}
          initialStatus={status}
        />
      </Suspense>

      <PatientsList result={result} query={query} status={status} />
    </div>
  );
}
