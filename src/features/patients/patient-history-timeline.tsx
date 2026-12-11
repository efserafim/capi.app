import Link from "next/link";
import {
  CalendarDays,
  ClipboardSignature,
  FileText,
  Sparkles,
} from "lucide-react";
import type {
  HistoryKind,
  PatientHistoryItem,
} from "@/features/patients/history-queries";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateTime } from "@/lib/utils/datetime";
import { cn } from "@/lib/utils/cn";

const KIND_META: Record<
  HistoryKind,
  {
    label: string;
    icon: typeof Sparkles;
    tone: string;
  }
> = {
  evolution: {
    label: "Evolução",
    icon: Sparkles,
    tone: "bg-brand-100 text-brand-800",
  },
  appointment: {
    label: "Agenda",
    icon: CalendarDays,
    tone: "bg-[#f6ebe4] text-ink-800",
  },
  term: {
    label: "Termo",
    icon: FileText,
    tone: "bg-ink-100 text-ink-700",
  },
};

export function PatientHistoryTimeline({
  patientId,
  items,
}: {
  patientId: string;
  items: PatientHistoryItem[];
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={<ClipboardSignature className="h-6 w-6" />}
        title="Histórico ainda vazio"
        description="Quando houver evoluções, agendamentos ou termos, tudo aparece aqui em ordem."
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Link
              href={`/pacientes/${patientId}/evolucao`}
              className="inline-flex h-11 items-center rounded-2xl bg-brand-700 px-4 text-sm font-semibold text-white"
            >
              Registrar evolução
            </Link>
            <Link
              href={`/pacientes/${patientId}/agendamentos`}
              className="inline-flex h-11 items-center rounded-2xl border border-ink-200 bg-card px-4 text-sm font-semibold text-ink-800"
            >
              Ver agenda
            </Link>
          </div>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-ink-900">Histórico clínico</h2>
        <p className="mt-1 text-sm text-ink-500">
          Linha do tempo com evoluções, agendamentos e termos assinados.
        </p>
      </div>

      <ol className="relative space-y-4 border-l-2 border-brand-100 pl-5">
        {items.map((item) => {
          const meta = KIND_META[item.kind];
          const Icon = meta.icon;

          return (
            <li key={item.id} className="relative">
              <span
                className={cn(
                  "absolute -left-[1.7rem] top-4 flex h-8 w-8 items-center justify-center rounded-full ring-4 ring-[#f3ebe6]",
                  meta.tone,
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden />
              </span>

              <Link
                href={item.href}
                className="block rounded-[1.35rem] border border-ink-100/80 bg-card p-4 shadow-[0_10px_30px_rgba(58,42,36,0.05)] transition hover:-translate-y-0.5 hover:shadow-md sm:p-5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold",
                      meta.tone,
                    )}
                  >
                    {meta.label}
                  </span>
                  <time className="text-xs font-medium text-ink-400">
                    {formatDateTime(item.at)}
                  </time>
                  {item.meta ? (
                    <span className="text-xs font-medium text-ink-400">
                      · {item.meta}
                    </span>
                  ) : null}
                </div>
                <h3 className="mt-2 text-base font-semibold text-ink-900">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-500">
                  {item.description}
                </p>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
