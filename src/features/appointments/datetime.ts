import { APP_TIMEZONE, getZonedParts } from "@/lib/utils/datetime";

/** Interpreta `yyyy-MM-ddTHH:mm` como horário de São Paulo e devolve ISO UTC */
export function saoPauloLocalToIso(local: string): string {
  const [datePart, timePart] = local.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);

  const asUtcGuess = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: APP_TIMEZONE,
    timeZoneName: "shortOffset",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  const parts = formatter.formatToParts(asUtcGuess);
  const offsetPart = parts.find((part) => part.type === "timeZoneName")?.value;
  const match = offsetPart?.match(/GMT([+-]\d{1,2})(?::?(\d{2}))?/);
  let offsetMinutes = -180; // fallback BRT
  if (match) {
    const hours = Number(match[1]);
    const mins = Number(match[2] ?? "0");
    offsetMinutes = hours * 60 + Math.sign(hours || 1) * mins;
    // GMT-3 => -180
  }

  const utcMillis =
    Date.UTC(year, month - 1, day, hour, minute, 0) - offsetMinutes * 60_000;
  return new Date(utcMillis).toISOString();
}

export function isoToSaoPauloLocalInput(iso: string): string {
  const p = getZonedParts(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`;
}

export function addMinutesIso(iso: string, minutes: number): string {
  return new Date(new Date(iso).getTime() + minutes * 60_000).toISOString();
}

export function buildGoogleCalendarUrl(input: {
  title: string;
  startIso: string;
  endIso: string;
  details?: string;
}): string {
  const format = (iso: string) =>
    new Date(iso)
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}Z$/, "Z");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: input.title,
    dates: `${format(input.startIso)}/${format(input.endIso)}`,
  });

  if (input.details) {
    params.set("details", input.details);
  }

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
