import type { AppointmentStatus } from "@/lib/supabase/types";

/** Grade começa às 7h para caber atendimentos cedo (ex.: 07:00). */
export const CALENDAR_START_HOUR = 7;
export const CALENDAR_END_HOUR = 20;
export const CALENDAR_HOUR_HEIGHT = 72;
/** Altura mínima para horário + nome caberem sem cortar. */
export const CALENDAR_CARD_MIN_HEIGHT = 52;

export type CalendarTone = {
  label: string;
  card: string;
  accent: string;
  dot: string;
};

export const APPOINTMENT_CALENDAR_TONE: Record<AppointmentStatus, CalendarTone> =
  {
    scheduled: {
      label: "Agendado",
      card: "border-[#c8e6c9]/80 bg-[#eef8ef] text-[#1b5e20]",
      accent: "bg-[#43a047]",
      dot: "bg-[#43a047]",
    },
    completed: {
      label: "Concluído",
      card: "border-[#d7c6f0]/80 bg-[#f3eef9] text-[#4a2f73]",
      accent: "bg-[#8e6bb8]",
      dot: "bg-[#8e6bb8]",
    },
    no_show: {
      label: "Faltou",
      card: "border-[#f0d5a8]/80 bg-[#fff6e8] text-[#8a5a12]",
      accent: "bg-[#e6a23c]",
      dot: "bg-[#e6a23c]",
    },
    cancelled: {
      label: "Cancelado",
      card: "border-ink-200/80 bg-ink-50 text-ink-500",
      accent: "bg-ink-300",
      dot: "bg-ink-300",
    },
  };

export const CALENDAR_LEGEND: Array<{
  label: string;
  className: string;
}> = [
  { label: "Agendado", className: "bg-[#eef8ef] text-[#1b5e20]" },
  { label: "Concluído", className: "bg-[#f3eef9] text-[#4a2f73]" },
  { label: "Faltou", className: "bg-[#fff6e8] text-[#8a5a12]" },
];

export function minutesFromCalendarStart(hour: number, minute: number) {
  return (hour - CALENDAR_START_HOUR) * 60 + minute;
}

export function calendarTopPx(hour: number, minute: number) {
  return (minutesFromCalendarStart(hour, minute) / 60) * CALENDAR_HOUR_HEIGHT;
}

export function calendarHeightPx(durationMinutes: number) {
  return Math.max(
    CALENDAR_CARD_MIN_HEIGHT,
    (Math.max(durationMinutes, 30) / 60) * CALENDAR_HOUR_HEIGHT,
  );
}
