import { listAppointmentsByPatient } from "@/features/appointments/queries";
import { listEvolutionsByPatient } from "@/features/evolutions/queries";
import { listPatientTerms } from "@/features/terms/queries";
import { APPOINTMENT_STATUS_LABEL } from "@/features/appointments/status-label";
import { formatCurrency } from "@/lib/utils/currency";

export type HistoryKind = "evolution" | "appointment" | "term";

export type PatientHistoryItem = {
  id: string;
  kind: HistoryKind;
  at: string;
  title: string;
  description: string;
  href: string;
  meta?: string;
};

export async function getPatientHistory(
  patientId: string,
): Promise<PatientHistoryItem[]> {
  const [evolutions, appointments, terms] = await Promise.all([
    listEvolutionsByPatient(patientId),
    listAppointmentsByPatient(patientId),
    listPatientTerms(patientId),
  ]);

  const items: PatientHistoryItem[] = [
    ...evolutions.map((item) => ({
      id: `evolution-${item.id}`,
      kind: "evolution" as const,
      at: item.performed_at,
      title: item.services?.name ?? "Evolução clínica",
      description: item.notes?.trim()
        ? item.notes.trim().slice(0, 140)
        : "Registro de evolução com fotos e anotações.",
      href: `/pacientes/${patientId}/evolucao`,
      meta:
        item.photoUrls.before || item.photoUrls.after
          ? "Com fotos"
          : undefined,
    })),
    ...appointments.map((item) => ({
      id: `appointment-${item.id}`,
      kind: "appointment" as const,
      at: item.starts_at,
      title: item.services?.name ?? "Agendamento",
      description: APPOINTMENT_STATUS_LABEL[item.status],
      href: `/pacientes/${patientId}/agendamentos`,
      meta:
        item.status === "completed" && item.charged_cents != null
          ? formatCurrency(item.charged_cents)
          : undefined,
    })),
    ...terms.map((item) => ({
      id: `term-${item.id}`,
      kind: "term" as const,
      at: item.created_at,
      title: item.title,
      description: "Termo assinado e arquivado na ficha.",
      href: `/pacientes/${patientId}/termos`,
    })),
  ];

  return items.sort(
    (a, b) => new Date(b.at).getTime() - new Date(a.at).getTime(),
  );
}
