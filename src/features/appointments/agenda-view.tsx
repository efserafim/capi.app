"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { AgendaWeekGrid } from "@/features/appointments/agenda-week-grid";
import { AppointmentCard } from "@/features/appointments/appointment-card";
import { AppointmentForm } from "@/features/appointments/appointment-form";
import type { AppointmentWithRelations } from "@/features/appointments/queries";
import type { Patient } from "@/features/patients/queries";
import type { Service } from "@/features/services/queries";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { toSaoPauloDate } from "@/lib/utils/datetime";
import { cn } from "@/lib/utils/cn";

type ViewMode = "day" | "week" | "month";

const WEEK_STARTS_ON = 1 as const;

function buildReminder(
  template: string,
  appointment: AppointmentWithRelations,
) {
  const start = toSaoPauloDate(appointment.starts_at);
  return template
    .replaceAll("{nome}", appointment.patients?.name ?? "")
    .replaceAll("{data}", format(start, "dd/MM/yyyy"))
    .replaceAll("{hora}", format(start, "HH:mm"))
    .replaceAll("{servico}", appointment.services?.name ?? "");
}

export function AgendaView({
  initialDate,
  initialView,
  appointments,
  patients,
  services,
  reminderTemplate,
  editing,
}: {
  initialDate: string;
  initialView: ViewMode;
  appointments: AppointmentWithRelations[];
  patients: Patient[];
  services: Service[];
  reminderTemplate: string;
  editing?: AppointmentWithRelations | null;
}) {
  const router = useRouter();
  const view = initialView;
  const [cursor] = useState(() => new Date(initialDate));
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(Boolean(editing));
  const [draftStartsAt, setDraftStartsAt] = useState(
    `${format(new Date(initialDate), "yyyy-MM-dd")}T09:00`,
  );
  const [selectedId, setSelectedId] = useState<string | null>(
    editing?.id ?? null,
  );

  function openPeriod(nextDate: Date, nextView: ViewMode = view) {
    const params = new URLSearchParams();
    params.set("date", format(nextDate, "yyyy-MM-dd"));
    if (nextView !== "week") params.set("view", nextView);
    router.push(`/agenda?${params.toString()}`);
  }

  const rangeDays = useMemo(() => {
    if (view === "day") return [cursor];
    if (view === "week") {
      const start = startOfWeek(cursor, { weekStartsOn: WEEK_STARTS_ON });
      const end = endOfWeek(cursor, { weekStartsOn: WEEK_STARTS_ON });
      return eachDayOfInterval({ start, end });
    }
    const start = startOfWeek(startOfMonth(cursor), {
      weekStartsOn: WEEK_STARTS_ON,
    });
    const end = endOfWeek(endOfMonth(cursor), { weekStartsOn: WEEK_STARTS_ON });
    return eachDayOfInterval({ start, end });
  }, [cursor, view]);

  const appointmentsByDay = useMemo(() => {
    const map = new Map<string, AppointmentWithRelations[]>();
    for (const item of appointments) {
      const key = format(toSaoPauloDate(item.starts_at), "yyyy-MM-dd");
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    }
    return map;
  }, [appointments]);

  const gridAppointments = useMemo(() => {
    return rangeDays.flatMap((day) => {
      const key = format(day, "yyyy-MM-dd");
      return appointmentsByDay.get(key) ?? [];
    });
  }, [appointmentsByDay, rangeDays]);

  const selectedAppointment =
    appointments.find((item) => item.id === selectedId) ?? null;

  function shift(direction: -1 | 1) {
    const next =
      view === "day"
        ? addDays(cursor, direction)
        : view === "week"
          ? addDays(cursor, direction * 7)
          : addMonths(cursor, direction);
    openPeriod(next);
  }

  function openCreate(day: Date, hour = 9) {
    setDraftStartsAt(
      `${format(day, "yyyy-MM-dd")}T${String(hour).padStart(2, "0")}:00`,
    );
    setCreating(true);
    setShowForm(true);
    setSelectedId(null);
  }

  const title =
    view === "month"
      ? format(cursor, "MMMM yyyy", { locale: ptBR })
      : view === "week"
        ? `${format(rangeDays[0], "d MMM", { locale: ptBR })} – ${format(rangeDays[rangeDays.length - 1], "d MMM yyyy", { locale: ptBR })}`
        : format(cursor, "EEEE, d 'de' MMMM", { locale: ptBR });

  const periodCount = gridAppointments.length;
  const scheduledCount = gridAppointments.filter(
    (item) => item.status === "scheduled",
  ).length;

  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-[1.5rem] border border-ink-100/80 bg-card shadow-card">
        <div className="flex flex-col gap-4 bg-gradient-to-br from-[#FCF8F5] via-card to-[#F7EFEA] p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex gap-1.5">
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  onClick={() => shift(-1)}
                  aria-label="Período anterior"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  onClick={() => shift(1)}
                  aria-label="Próximo período"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-xl font-semibold capitalize tracking-tight text-ink-900 sm:text-2xl">
                  {title}
                </h2>
                <p className="mt-0.5 text-sm text-ink-500">
                  {periodCount === 0
                    ? "Nenhum atendimento neste período"
                    : `${periodCount} atendimento${periodCount === 1 ? "" : "s"}${
                        scheduledCount > 0
                          ? ` · ${scheduledCount} agendado${scheduledCount === 1 ? "" : "s"}`
                          : ""
                      }`}
                </p>
              </div>
            </div>
            <Button type="button" onClick={() => openCreate(cursor, 9)}>
              <Plus className="h-4 w-4" />
              Novo agendamento
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => openPeriod(new Date(), view)}
            >
              Hoje
            </Button>
            <div className="inline-flex rounded-2xl border border-ink-100 bg-card/80 p-1 shadow-sm">
              {(["day", "week", "month"] as const).map((mode) => (
                <Button
                  key={mode}
                  type="button"
                  size="sm"
                  variant={view === mode ? "primary" : "ghost"}
                  className={cn(
                    "min-w-[4.5rem]",
                    view !== mode && "text-ink-600",
                  )}
                  onClick={() => openPeriod(cursor, mode)}
                >
                  {mode === "day" ? "Dia" : mode === "week" ? "Semana" : "Mês"}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showForm ? (
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-ink-900">
              {editing && !creating ? "Editar agendamento" : "Novo agendamento"}
            </h3>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setShowForm(false);
                setCreating(false);
              }}
            >
              Fechar
            </Button>
          </div>
          {patients.length === 0 ||
          services.filter((service) => service.active).length === 0 ? (
            <EmptyState
              title="Faltam cadastros"
              description="Cadastre ao menos uma paciente e um serviço ativo para agendar."
              action={
                <div className="flex gap-2">
                  <Link
                    href="/pacientes/novo"
                    className="text-sm font-semibold text-brand-800"
                  >
                    Pacientes
                  </Link>
                  <Link
                    href="/servicos"
                    className="text-sm font-semibold text-brand-800"
                  >
                    Serviços
                  </Link>
                </div>
              }
            />
          ) : (
            <AppointmentForm
              patients={patients}
              services={services}
              appointment={creating ? undefined : (editing ?? undefined)}
              defaultStartsAtLocal={draftStartsAt}
              onSuccess={() => {
                setShowForm(false);
                setCreating(false);
              }}
            />
          )}
        </Card>
      ) : null}

      {view === "month" ? (
        <div className="overflow-hidden rounded-[1.5rem] border border-ink-100/80 bg-card shadow-card">
          <div className="grid grid-cols-7 gap-1 border-b border-ink-100 bg-[#FCF8F5]/80 px-2 pt-3 pb-2 sm:px-4">
            {["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map(
              (label, index) => (
                <div
                  key={`${label}-${index}`}
                  className="pb-1 text-center text-[11px] font-semibold tracking-[0.12em] text-ink-400 uppercase"
                >
                  {label}
                </div>
              ),
            )}
          </div>
          <div className="grid grid-cols-7 gap-1.5 p-2 sm:gap-2 sm:p-4">
            {rangeDays.map((day) => {
              const key = format(day, "yyyy-MM-dd");
              const dayItems = appointmentsByDay.get(key) ?? [];
              const selected = isSameDay(day, cursor);
              const today = isSameDay(day, new Date());
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => openPeriod(day, "day")}
                  className={cn(
                    "min-h-[4.5rem] rounded-2xl border p-1.5 text-left transition sm:min-h-24 sm:p-2",
                    selected
                      ? "border-brand-300 bg-brand-50 ring-2 ring-brand-600/80"
                      : today
                        ? "border-brand-200 bg-brand-50/70 hover:bg-brand-50"
                        : "border-transparent hover:border-ink-100 hover:bg-ink-50",
                    !isSameMonth(day, cursor) && "opacity-40",
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex h-7 min-w-7 items-center justify-center rounded-full px-1 text-xs font-semibold",
                      today ? "bg-brand-700 text-white" : "text-ink-700",
                    )}
                  >
                    {format(day, "d")}
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {dayItems.slice(0, 4).map((item) => (
                      <span
                        key={item.id}
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          item.status === "scheduled" && "bg-[#43a047]",
                          item.status === "completed" && "bg-[#8e6bb8]",
                          item.status === "no_show" && "bg-[#e6a23c]",
                          item.status === "cancelled" && "bg-ink-300",
                        )}
                      />
                    ))}
                    {dayItems.length > 4 ? (
                      <span className="text-[10px] font-semibold text-ink-400">
                        +{dayItems.length - 4}
                      </span>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <AgendaWeekGrid
          days={rangeDays}
          appointments={gridAppointments}
          selectedId={selectedId}
          onSelectAppointment={(appointment) => {
            setSelectedId(appointment.id);
            setShowForm(false);
            setCreating(false);
          }}
          onCreateAt={openCreate}
        />
      )}

      {selectedAppointment ? (
        <AppointmentCard
          appointment={selectedAppointment}
          reminderText={buildReminder(reminderTemplate, selectedAppointment)}
        />
      ) : view === "month" ? (
        <EmptyState
          title="Escolha um dia"
          description="Toque em um dia do mês para ver a grade de horários."
        />
      ) : gridAppointments.length === 0 ? (
        <EmptyState
          title="Nenhum agendamento neste período"
          description="Toque em um horário vazio na grade para criar um novo."
        />
      ) : (
        <p className="text-sm text-ink-500">
          Toque em um horário na grade para ver detalhes, lembrete e ações.
        </p>
      )}
    </div>
  );
}
