import type { AppointmentStatus } from "@/lib/supabase/types";

export const CALENDAR_START_HOUR = 8;
export const CALENDAR_END_HOUR = 20;
export const CALENDAR_HOUR_HEIGHT = 72;

export type CalendarTone = {
  label: string;
  card: string;
  dot: string;
};

export const APPOINTMENT_CALENDAR_TONE: Record<AppointmentStatus, CalendarTone> =
  {
    scheduled: {
      label: "Agendado",
      card: "border-[#c8e6c9] bg-[#e8f5e9] text-[#1b5e20]",
      dot: "bg-[#43a047]",
    },
    completed: {
      label: "Concluído",
      card: "border-[#d7c6f0] bg-[#efe8f8] text-[#4a2f73]",
      dot: "bg-[#8e6bb8]",
    },
    no_show: {
      label: "Faltou",
      card: "border-[#f0d5a8] bg-[#fff3e0] text-[#8a5a12]",
      dot: "bg-[#e6a23c]",
    },
    cancelled: {
      label: "Cancelado",
      card: "border-ink-200 bg-ink-50 text-ink-500",
      dot: "bg-ink-300",
    },
  };

export const CALENDAR_LEGEND: Array<{
  label: string;
  className: string;
}> = [
  { label: "Agendado", className: "bg-[#e8f5e9] text-[#1b5e20]" },
  { label: "Concluído", className: "bg-[#efe8f8] text-[#4a2f73]" },
  { label: "Faltou", className: "bg-[#fff3e0] text-[#8a5a12]" },
];

export function minutesFromCalendarStart(hour: number, minute: number) {
  return (hour - CALENDAR_START_HOUR) * 60 + minute;
}

export function calendarTopPx(hour: number, minute: number) {
  return (minutesFromCalendarStart(hour, minute) / 60) * CALENDAR_HOUR_HEIGHT;
}

export function calendarHeightPx(durationMinutes: number) {
  return Math.max(
    28,
    (Math.max(durationMinutes, 20) / 60) * CALENDAR_HOUR_HEIGHT,
  );
}
