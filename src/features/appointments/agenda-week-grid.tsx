"use client";

import { format, getDay, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { AppointmentWithRelations } from "@/features/appointments/queries";
import {
  APPOINTMENT_CALENDAR_TONE,
  CALENDAR_CARD_MIN_HEIGHT,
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

const GUTTER = 64;

function isWeekend(day: Date) {
  const weekday = getDay(day);
  return weekday === 0 || weekday === 6;
}

export function AgendaWeekGrid({
  days,
  appointments,
  selectedId,
  onSelectAppointment,
  onCreateAt,
}: AgendaWeekGridProps) {
  const today = new Date();
  const nowParts = getZonedParts(today);
  const gridHeight =
    (CALENDAR_END_HOUR - CALENDAR_START_HOUR) * CALENDAR_HOUR_HEIGHT;
  const showNowLine =
    nowParts.hour >= CALENDAR_START_HOUR &&
    nowParts.hour < CALENDAR_END_HOUR;
  const nowTop = calendarTopPx(nowParts.hour, nowParts.minute);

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
        <div className="min-w-[680px] md:min-w-[760px]">
          <div
            className="sticky top-0 z-20 grid border-b border-ink-100 bg-gradient-to-b from-[#FCF8F5] to-card"
            style={{
              gridTemplateColumns: `${GUTTER}px repeat(${days.length}, minmax(0, 1fr))`,
            }}
          >
            <div className="border-r border-ink-100/80" />
            {days.map((day) => {
              const isToday = isSameDay(day, today);
              const weekend = isWeekend(day);
              const count =
                appointmentsByDay.get(format(day, "yyyy-MM-dd"))?.length ?? 0;

              return (
                <div
                  key={day.toISOString()}
                  className={cn(
                    "relative border-r border-ink-100/80 px-2 py-3 text-center last:border-r-0",
                    isToday && "bg-brand-50/80",
                    weekend && !isToday && "bg-[#F7F0EB]/70",
                  )}
                >
                  {isToday ? (
                    <span className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-brand-700" />
                  ) : null}
                  <p
                    className={cn(
                      "text-[10px] font-semibold tracking-[0.16em] uppercase",
                      isToday ? "text-brand-800" : "text-ink-400",
                    )}
                  >
                    {format(day, "EEE", { locale: ptBR }).replace(".", "")}
                  </p>
                  <div className="mt-1.5 flex flex-col items-center gap-1">
                    <span
                      className={cn(
                        "inline-flex h-9 w-9 items-center justify-center rounded-full text-lg font-semibold tracking-tight",
                        isToday
                          ? "bg-brand-700 text-white shadow-[0_8px_18px_rgba(163,78,64,0.28)]"
                          : "text-ink-800",
                      )}
                    >
                      {format(day, "d")}
                    </span>
                    {count > 0 ? (
                      <span
                        className={cn(
                          "text-[10px] font-medium",
                          isToday ? "text-brand-700" : "text-ink-400",
                        )}
                      >
                        {count} atend.
                      </span>
                    ) : (
                      <span className="h-3.5" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className="grid"
            style={{
              gridTemplateColumns: `${GUTTER}px repeat(${days.length}, minmax(0, 1fr))`,
            }}
          >
            <div
              className="relative border-r border-ink-100/80 bg-[#FCF8F5]/60"
              style={{ height: gridHeight }}
            >
              {HOURS.map((hour) => (
                <div
                  key={hour}
                  className="absolute right-2.5 text-[11px] font-semibold tabular-nums text-ink-400"
                  style={{
                    top: (hour - CALENDAR_START_HOUR) * CALENDAR_HOUR_HEIGHT + 6,
                  }}
                >
                  {String(hour).padStart(2, "0")}:00
                </div>
              ))}
            </div>

            {days.map((day) => {
              const key = format(day, "yyyy-MM-dd");
              const dayAppointments = appointmentsByDay.get(key) ?? [];
              const isToday = isSameDay(day, today);
              const weekend = isWeekend(day);

              return (
                <div
                  key={key}
                  className={cn(
                    "relative border-r border-ink-100/80 last:border-r-0",
                    isToday && "bg-brand-50/35",
                    weekend && !isToday && "bg-[#F7F0EB]/40",
                  )}
                  style={{ height: gridHeight }}
                >
                  {HOURS.map((hour) => (
                    <button
                      key={`${key}-${hour}`}
                      type="button"
                      aria-label={`Novo agendamento ${format(day, "dd/MM")} às ${hour}:00`}
                      onClick={() => onCreateAt(day, hour)}
                      className="absolute inset-x-0 border-t border-dashed border-ink-100/90 transition hover:bg-brand-50/60"
                      style={{
                        top:
                          (hour - CALENDAR_START_HOUR) * CALENDAR_HOUR_HEIGHT,
                        height: CALENDAR_HOUR_HEIGHT,
                      }}
                    />
                  ))}

                  {isToday && showNowLine ? (
                    <div
                      className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
                      style={{ top: nowTop }}
                    >
                      <span className="h-2.5 w-2.5 -translate-x-1 rounded-full bg-brand-700 shadow" />
                      <span className="h-[2px] flex-1 bg-brand-700/80" />
                    </div>
                  ) : null}

                  {dayAppointments.map((appointment) => {
                    const start = getZonedParts(appointment.starts_at);
                    const end = getZonedParts(appointment.ends_at);
                    const duration =
                      end.hour * 60 +
                      end.minute -
                      (start.hour * 60 + start.minute);
                    const tone = APPOINTMENT_CALENDAR_TONE[appointment.status];
                    const selected = selectedId === appointment.id;
                    const clampedTop = Math.max(
                      0,
                      calendarTopPx(start.hour, start.minute),
                    );
                    const cardHeight = calendarHeightPx(
                      duration ||
                        appointment.services?.duration_minutes ||
                        60,
                    );
                    const showService = cardHeight >= CALENDAR_HOUR_HEIGHT - 8;
                    const timeLabel = `${String(start.hour).padStart(2, "0")}:${String(start.minute).padStart(2, "0")}`;

                    return (
                      <button
                        key={appointment.id}
                        type="button"
                        title={`${timeLabel} · ${appointment.patients?.name ?? "Paciente"} · ${appointment.services?.name ?? "Serviço"}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          onSelectAppointment(appointment);
                        }}
                        className={cn(
                          "absolute inset-x-1 z-10 flex overflow-hidden rounded-lg border text-left shadow-[0_3px_10px_rgba(58,42,36,0.05)] transition hover:brightness-[0.98]",
                          tone.card,
                          selected && "ring-2 ring-brand-600 ring-offset-1",
                        )}
                        style={{
                          top: clampedTop,
                          height: cardHeight,
                          minHeight: CALENDAR_CARD_MIN_HEIGHT,
                        }}
                      >
                        <span
                          className={cn(
                            "w-1 shrink-0 self-stretch",
                            tone.accent,
                          )}
                        />
                        <div
                          className={cn(
                            "flex min-w-0 flex-1 flex-col justify-center gap-0.5 pr-2 pl-2",
                            showService ? "py-1.5" : "py-1",
                          )}
                        >
                          <p className="truncate text-[11px] leading-none font-semibold">
                            <span className="tabular-nums">{timeLabel}</span>
                            <span className="mx-1 opacity-40">·</span>
                            <span>
                              {appointment.patients?.name ?? "Paciente"}
                            </span>
                          </p>
                          {showService ? (
                            <p className="truncate text-[10px] leading-tight opacity-75">
                              {appointment.services?.name ?? "Serviço"}
                            </p>
                          ) : null}
                        </div>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 bg-[#FCF8F5]/70 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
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
        <p className="text-[11px] text-ink-400">
          Toque num horário vazio para agendar · linha vermelha = agora
        </p>
      </div>
    </div>
  );
}
