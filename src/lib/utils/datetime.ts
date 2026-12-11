import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

export const APP_TIMEZONE = "America/Sao_Paulo";

function toDate(value: Date | string): Date {
  return typeof value === "string" ? parseISO(value) : value;
}

/** Partes de data/hora no fuso America/Sao_Paulo */
export function getZonedParts(value: Date | string) {
  const date = toDate(value);
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  const parts = formatter.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "00";

  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    hour: Number(get("hour")),
    minute: Number(get("minute")),
    second: Number(get("second")),
  };
}

/** Date “local” equivalente ao instante no fuso de São Paulo (para format do date-fns) */
export function toSaoPauloDate(value: Date | string): Date {
  const p = getZonedParts(value);
  return new Date(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
}

export function nowInSaoPaulo(): Date {
  return toSaoPauloDate(new Date());
}

export function formatDate(
  value: Date | string,
  pattern = "dd/MM/yyyy",
): string {
  return format(toSaoPauloDate(value), pattern, { locale: ptBR });
}

export function formatTime(value: Date | string, pattern = "HH:mm"): string {
  return format(toSaoPauloDate(value), pattern, { locale: ptBR });
}

export function formatDateTime(
  value: Date | string,
  pattern = "dd/MM/yyyy 'às' HH:mm",
): string {
  return format(toSaoPauloDate(value), pattern, { locale: ptBR });
}

export function formatLocalDateLabel(value: Date | string): string {
  return format(toSaoPauloDate(value), "EEEE, d 'de' MMMM", { locale: ptBR });
}
