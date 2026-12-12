import Link from "next/link";
import { ArrowLeft, MessageCircle, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Patient } from "@/features/patients/queries";
import { formatPhoneDisplay, whatsappUrl } from "@/lib/utils/phone";

export function PatientHeader({ patient }: { patient: Patient }) {
  return (
    <div className="space-y-4">
      <Link
        href="/pacientes"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 transition hover:text-ink-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Pacientes
      </Link>

      <div className="rounded-[1.25rem] border border-ink-100/80 bg-card p-4 shadow-card sm:rounded-[1.5rem] sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[1.55rem] leading-tight font-semibold tracking-tight text-ink-900 sm:text-3xl">
                {patient.name}
              </h1>
              <Badge tone={patient.status === "active" ? "success" : "neutral"}>
                {patient.status === "active" ? "Ativo" : "Inativo"}
              </Badge>
              {patient.archived_at ? (
                <Badge tone="warning">Arquivado</Badge>
              ) : null}
            </div>
            <p className="mt-2 text-sm text-ink-500">
              {formatPhoneDisplay(patient.phone)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <a
              href={whatsappUrl(patient.phone)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 min-h-11 items-center justify-center gap-2 rounded-2xl border border-ink-200 bg-card px-3.5 text-sm font-semibold text-ink-800 shadow-sm transition hover:bg-ink-50"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" />
              WhatsApp
            </a>
            <Link
              href={`/pacientes/${patient.id}/editar`}
              className="inline-flex h-11 min-h-11 items-center justify-center gap-2 rounded-2xl bg-brand-700 px-3.5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(163,78,64,0.22)] hover:bg-brand-800"
            >
              <Pencil className="h-4 w-4" />
              Editar
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
