import Link from "next/link";
import { ChevronLeft, ChevronRight, Phone, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import type { PatientListResult } from "@/features/patients/queries";
import { formatPhoneDisplay } from "@/lib/utils/phone";
import { formatDate } from "@/lib/utils/datetime";

type PatientsListProps = {
  result: PatientListResult;
  query: string;
  status: string;
};

export function PatientsList({ result, query, status }: PatientsListProps) {
  const { patients, page, totalPages, total } = result;

  if (patients.length === 0) {
    return (
      <EmptyState
        icon={<UserRound className="h-6 w-6" />}
        title={query ? "Nenhum paciente encontrado" : "Nenhum paciente ainda"}
        description={
          query
            ? "Tente outro nome ou telefone."
            : "Cadastre a primeira paciente para começar a ficha, anamnese e evolução."
        }
        action={
          !query ? (
            <Link
              href="/pacientes/novo"
              className="inline-flex h-12 items-center justify-center rounded-2xl bg-brand-700 px-5 font-semibold text-white shadow-[0_10px_24px_rgba(163,78,64,0.22)] hover:bg-brand-800"
            >
              Novo paciente
            </Link>
          ) : null
        }
      />
    );
  }

  function pageHref(nextPage: number) {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (status && status !== "active") params.set("status", status);
    if (nextPage > 1) params.set("page", String(nextPage));
    const qs = params.toString();
    return qs ? `/pacientes?${qs}` : "/pacientes";
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-500">
        {total} paciente{total === 1 ? "" : "s"}
      </p>

      <ul className="grid gap-3">
        {patients.map((patient) => (
          <li key={patient.id}>
            <Link href={`/pacientes/${patient.id}`}>
              <Card className="transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-50 to-gold-100 text-sm font-semibold tracking-wide text-brand-800">
                      {patient.name
                        .split(" ")
                        .slice(0, 2)
                        .map((part) => part[0])
                        .join("")
                        .toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-base font-semibold text-ink-900">
                          {patient.name}
                        </h2>
                        <Badge
                          tone={
                            patient.status === "active" ? "success" : "neutral"
                          }
                        >
                          {patient.status === "active" ? "Ativo" : "Inativo"}
                        </Badge>
                        {patient.archived_at ? (
                          <Badge tone="warning">Arquivado</Badge>
                        ) : null}
                      </div>
                      <p className="mt-2 flex items-center gap-2 text-sm text-ink-600">
                        <Phone className="h-4 w-4 shrink-0" />
                        {formatPhoneDisplay(patient.phone)}
                      </p>
                      {patient.birth_date ? (
                        <p className="mt-1 text-xs text-ink-400">
                          Nascimento: {formatDate(patient.birth_date)}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-brand-800">
                    Abrir
                  </span>
                </div>
              </Card>
            </Link>
          </li>
        ))}
      </ul>

      {totalPages > 1 ? (
        <div className="flex items-center justify-between gap-3 pt-2">
          {page > 1 ? (
            <Link
              href={pageHref(page - 1)}
              className="inline-flex h-11 items-center gap-1 rounded-2xl border border-ink-200 bg-card px-3 text-sm font-semibold text-ink-700 shadow-sm"
            >
              <ChevronLeft className="h-4 w-4" />
              Anterior
            </Link>
          ) : (
            <span />
          )}
          <span className="text-sm text-ink-500">
            Página {page} de {totalPages}
          </span>
          {page < totalPages ? (
            <Link
              href={pageHref(page + 1)}
              className="inline-flex h-11 items-center gap-1 rounded-2xl border border-ink-200 bg-card px-3 text-sm font-semibold text-ink-700 shadow-sm"
            >
              Próxima
              <ChevronRight className="h-4 w-4" />
            </Link>
          ) : (
            <span />
          )}
        </div>
      ) : null}
    </div>
  );
}
