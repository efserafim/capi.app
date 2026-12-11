"use client";

import { format, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { AppointmentWithRelations } from "@/features/appointments/queries";
import {
  APPOINTMENT_CALENDAR_TONE,
  CALENDAR_END_HOUR,
  CALENDAR_HOUR_HEIGHT,
  CALENDAR_LEGEND,
  CALENDAR_START_HOUR,
  calendarHeightPx,
  calendarTopPx,
} from "@/features/appointments/calendar-styles";
import { getZonedParts, toSaoPauloDate } from "@/lib/utils/datetime";
import { cn } from "@/lib/utils/cn";

type AgendaWeekGridProps = {
  days: Date[];
  appointments: AppointmentWithRelations[];
  selectedId?: string | null;
  onSelectAppointment: (appointment: AppointmentWithRelations) => void;
  onCreateAt: (day: Date, hour: number) => void;
};

const HOURS = Array.from(
  { length: CALENDAR_END_HOUR - CALENDAR_START_HOUR },
  (_, index) => CALENDAR_START_HOUR + index,
);

export function AgendaWeekGrid({
  days,
  appointments,
  selectedId,
  onSelectAppointment,
  onCreateAt,
}: AgendaWeekGridProps) {
  const today = new Date();
  const gridHeight =
    (CALENDAR_END_HOUR - CALENDAR_START_HOUR) * CALENDAR_HOUR_HEIGHT;

  const appointmentsByDay = new Map<string, AppointmentWithRelations[]>();
  for (const item of appointments) {
    const key = format(toSaoPauloDate(item.starts_at), "yyyy-MM-dd");
    const list = appointmentsByDay.get(key) ?? [];
    list.push(item);
    appointmentsByDay.set(key, list);
  }

  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-ink-100/80 bg-card shadow-card">
      <div className="overflow-x-auto">
        <div className="min-w-[720px]">
          <div
            className="grid border-b border-ink-100"
            style={{ gridTemplateColumns: `56px repeat(${days.length}, minmax(0, 1fr))` }}
          >
            <div className="border-r border-ink-100" />
            {days.map((day) => {
              const isToday = isSameDay(day, today);
              return (
                <div
                  key={day.toISOString()}
                  className={cn(
                    "border-r border-ink-100 px-2 py-3 text-center last:border-r-0",
                    isToday && "bg-brand-50/70",
                  )}
                >
                  <p
                    className={cn(
                      "text-[11px] font-semibold tracking-[0.14em] uppercase",
                      isToday ? "text-brand-800" : "text-ink-400",
                    )}
                  >
                    {format(day, "EEE", { locale: ptBR }).replace(".", "")}
                  </p>
                  <p
                    className={cn(
                      "mt-1 text-lg font-semibold tracking-tight",
                      isToday ? "text-brand-800" : "text-ink-800",
                    )}
                  >
                    {format(day, "d")}
                  </p>
                </div>
              );
            })}
          </div>

          <div
            className="grid"
            style={{ gridTemplateColumns: `56px repeat(${days.length}, minmax(0, 1fr))` }}
          >
            <div className="relative border-r border-ink-100" style={{ height: gridHeight }}>
              {HOURS.map((hour) => (
                <div
                  key={hour}
                  className="absolute right-2 -translate-y-1/2 text-[11px] font-medium text-ink-400"
                  style={{ top: (hour - CALENDAR_START_HOUR) * CALENDAR_HOUR_HEIGHT }}
                >
                  {String(hour).padStart(2, "0")}:00
                </div>
              ))}
            </div>

            {days.map((day) => {
              const key = format(day, "yyyy-MM-dd");
              const dayAppointments = appointmentsByDay.get(key) ?? [];
              const isToday = isSameDay(day, today);

              return (
                <div
                  key={key}
                  className={cn(
                    "relative border-r border-ink-100 last:border-r-0",
                    isToday && "bg-brand-50/40",
                  )}
                  style={{ height: gridHeight }}
                >
                  {HOURS.map((hour) => (
                    <button
                      key={`${key}-${hour}`}
                      type="button"
                      aria-label={`Novo agendamento ${format(day, "dd/MM")} às ${hour}:00`}
                      onClick={() => onCreateAt(day, hour)}
                      className="absolute inset-x-0 border-t border-ink-100/80 transition hover:bg-brand-50/50"
                      style={{
                        top: (hour - CALENDAR_START_HOUR) * CALENDAR_HOUR_HEIGHT,
                        height: CALENDAR_HOUR_HEIGHT,
                      }}
                    />
                  ))}

                  {dayAppointments.map((appointment) => {
                    const start = getZonedParts(appointment.starts_at);
                    const end = getZonedParts(appointment.ends_at);
                    const duration =
                      end.hour * 60 +
                      end.minute -
                      (start.hour * 60 + start.minute);
                    const tone = APPOINTMENT_CALENDAR_TONE[appointment.status];
                    const selected = selectedId === appointment.id;

                    return (
                      <button
                        key={appointment.id}
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          onSelectAppointment(appointment);
                        }}
                        className={cn(
                          "absolute inset-x-1 z-10 overflow-hidden rounded-xl border px-2 py-1.5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md",
                          tone.card,
                          selected && "ring-2 ring-brand-600 ring-offset-1",
                        )}
                        style={{
                          top: calendarTopPx(start.hour, start.minute),
                          height: calendarHeightPx(
                            duration ||
                              appointment.services?.duration_minutes ||
                              60,
                          ),
                        }}
                      >
                        <p className="truncate text-[11px] font-semibold">
                          {String(start.hour).padStart(2, "0")}:
                          {String(start.minute).padStart(2, "0")}
                          {" · "}
                          {appointment.patients?.name ?? "Paciente"}
                        </p>
                        <p className="mt-0.5 truncate text-[10px] opacity-80">
                          {appointment.services?.name ?? "Serviço"}
                        </p>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-ink-100 px-4 py-3">
        {CALENDAR_LEGEND.map((item) => (
          <span
            key={item.label}
            className={cn(
              "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold",
              item.className,
            )}
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}
