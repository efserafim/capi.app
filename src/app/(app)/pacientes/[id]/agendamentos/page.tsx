import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { AppointmentCard } from "@/features/appointments/appointment-card";
import { listAppointmentsByPatient } from "@/features/appointments/queries";
import { requireUser } from "@/features/patients/auth";
import {
  fillReminderTemplate,
  reminderVarsFromAppointment,
} from "@/features/reminders/template";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = {
  title: "Agendamentos",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AgendamentosPacientePage({ params }: PageProps) {
  const { id } = await params;
  const appointments = await listAppointmentsByPatient(id);
  const { supabase, user } = await requireUser();
  const { data: settings } = await supabase
    .from("app_settings")
    .select("whatsapp_reminder_template")
    .eq("user_id", user.id)
    .maybeSingle();

  const template =
    settings?.whatsapp_reminder_template ??
    "Olá {nome}! Lembrete do seu atendimento de {servico} em {data} às {hora}. Até breve!";

  if (appointments.length === 0) {
    return (
      <EmptyState
        icon={<CalendarDays className="h-6 w-6" />}
        title="Nenhum agendamento"
        description="Os horários desta paciente na agenda aparecem aqui."
        action={
          <Link
            href="/agenda"
            className="inline-flex h-12 items-center justify-center rounded-2xl bg-brand-600 px-5 font-semibold text-white"
          >
            Ir para a agenda
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      {appointments.map((appointment) => (
        <AppointmentCard
          key={appointment.id}
          appointment={appointment}
          reminderText={fillReminderTemplate(
            template,
            reminderVarsFromAppointment({
              patientName: appointment.patients?.name ?? "",
              serviceName: appointment.services?.name ?? "",
              startsAt: appointment.starts_at,
            }),
          )}
        />
      ))}
    </div>
  );
}
