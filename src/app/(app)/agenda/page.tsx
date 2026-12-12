import type { Metadata } from "next";
import {
  addDays,
  endOfMonth,
  endOfWeek,
  startOfMonth,
  startOfWeek,
  subDays,
} from "date-fns";
import { PageHeader } from "@/components/layout/page-header";
import { AgendaView } from "@/features/appointments/agenda-view";
import {
  getAppointmentById,
  listAppointmentsInRange,
} from "@/features/appointments/queries";
import { listActivePatientsForSelect } from "@/features/patients/queries";
import { listServices } from "@/features/services/queries";
import { requireUser } from "@/features/patients/auth";
import { nowInSaoPaulo } from "@/lib/utils/datetime";

export const metadata: Metadata = {
  title: "Agenda",
};

type PageProps = {
  searchParams: Promise<{ view?: string; date?: string; edit?: string }>;
};

export default async function AgendaPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const view =
    params.view === "day" || params.view === "month" ? params.view : "week";
  const baseDate = params.date ? new Date(params.date) : nowInSaoPaulo();

  const rangeStart = startOfWeek(startOfMonth(subDays(baseDate, 7)), {
    weekStartsOn: 1,
  });
  const rangeEnd = endOfWeek(endOfMonth(addDays(baseDate, 7)), {
    weekStartsOn: 1,
  });

  const { supabase, user } = await requireUser();
  const [{ data: settings }, appointments, patients, services, editing] =
    await Promise.all([
      supabase
        .from("app_settings")
        .select("whatsapp_reminder_template")
        .eq("user_id", user.id)
        .maybeSingle(),
      listAppointmentsInRange(rangeStart.toISOString(), rangeEnd.toISOString()),
      listActivePatientsForSelect(),
      listServices(),
      params.edit ? getAppointmentById(params.edit) : Promise.resolve(null),
    ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Agenda"
        description="Visão clara por dia, semana ou mês — toque num horário vazio para agendar."
      />

      <AgendaView
        initialDate={baseDate.toISOString()}
        initialView={view}
        appointments={appointments}
        patients={patients}
        services={services}
        reminderTemplate={
          settings?.whatsapp_reminder_template ??
          "Olá {nome}! Lembrete do seu atendimento de {servico} em {data} às {hora}. Até breve!"
        }
        editing={editing}
      />
    </div>
  );
}
