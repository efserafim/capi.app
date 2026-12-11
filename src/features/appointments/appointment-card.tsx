"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CalendarPlus, Clock3, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { setAppointmentStatus } from "@/features/appointments/actions";
import { CompleteAppointmentForm } from "@/features/appointments/complete-form";
import { buildGoogleCalendarUrl } from "@/features/appointments/datetime";
import type { AppointmentWithRelations } from "@/features/appointments/queries";
import {
  APPOINTMENT_STATUS_LABEL,
  PAYMENT_METHOD_LABEL,
} from "@/features/appointments/status-label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils/currency";
import { formatDateTime, formatTime } from "@/lib/utils/datetime";
import { whatsappUrl } from "@/lib/utils/phone";

function statusTone(status: AppointmentWithRelations["status"]) {
  if (status === "completed") return "success" as const;
  if (status === "cancelled") return "neutral" as const;
  if (status === "no_show") return "danger" as const;
  return "brand" as const;
}

export function AppointmentCard({
  appointment,
  reminderText,
}: {
  appointment: AppointmentWithRelations;
  reminderText?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [completing, setCompleting] = useState(false);

  const patient = appointment.patients;
  const service = appointment.services;
  const title = `${service?.name ?? "Atendimento"} — ${patient?.name ?? "Paciente"}`;

  const googleUrl = buildGoogleCalendarUrl({
    title,
    startIso: appointment.starts_at,
    endIso: appointment.ends_at,
    details: appointment.notes ?? undefined,
  });

  function runStatus(status: "cancelled" | "no_show" | "scheduled") {
    startTransition(async () => {
      const result = await setAppointmentStatus(appointment.id, status);
      if (result.error) toast.error(result.error);
      else toast.success(result.success);
    });
  }

  return (
    <Card className="space-y-4 transition hover:border-brand-200">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 gap-3">
          <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-brand-50 to-gold-100 text-brand-800">
            <Clock3 className="h-4 w-4" />
            <span className="mt-0.5 text-[10px] font-bold tracking-wide">
              {formatTime(appointment.starts_at)}
            </span>
          </span>
          <div className="min-w-0">
            <p className="text-sm font-medium text-brand-800">
              {formatTime(appointment.starts_at)} –{" "}
              {formatTime(appointment.ends_at)}
            </p>
            <h3 className="truncate text-base font-semibold text-ink-900">
              {patient?.name ?? "Paciente"}
            </h3>
            <p className="text-sm text-ink-500">
              {service?.name ?? "Serviço"} ·{" "}
              {formatCurrency(
                appointment.charged_cents ?? service?.price_cents ?? 0,
              )}
            </p>
            <p className="mt-1 text-xs text-ink-400">
              {formatDateTime(appointment.starts_at)}
            </p>
          </div>
        </div>
        <Badge tone={statusTone(appointment.status)}>
          {APPOINTMENT_STATUS_LABEL[appointment.status]}
        </Badge>
      </div>

      {appointment.payment_method ? (
        <p className="rounded-xl bg-ink-50 px-3 py-2 text-sm text-ink-600">
          Pagamento: {PAYMENT_METHOD_LABEL[appointment.payment_method]}
        </p>
      ) : null}

      {completing ? (
        <CompleteAppointmentForm
          appointment={appointment}
          onCancel={() => setCompleting(false)}
        />
      ) : (
        <div className="flex flex-wrap gap-2">
          {appointment.status === "scheduled" ? (
            <>
              <Button
                type="button"
                size="sm"
                loading={pending}
                onClick={() => setCompleting(true)}
              >
                Concluir
              </Button>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                loading={pending}
                onClick={() => runStatus("no_show")}
              >
                Faltou
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                loading={pending}
                onClick={() => runStatus("cancelled")}
              >
                Cancelar
              </Button>
            </>
          ) : null}

          {patient?.phone ? (
            <a
              href={whatsappUrl(
                patient.phone,
                reminderText ??
                  `Olá ${patient.name}! Lembrete do seu atendimento.`,
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-2xl border border-ink-200 bg-card px-3 text-sm font-semibold text-ink-800 shadow-sm"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600" />
              Lembrete
            </a>
          ) : null}

          <a
            href={googleUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center gap-1.5 rounded-2xl border border-ink-200 bg-card px-3 text-sm font-semibold text-ink-800 shadow-sm"
          >
            <CalendarPlus className="h-4 w-4" />
            Google Agenda
          </a>

          <Link
            href={`/agenda?edit=${appointment.id}`}
            className="inline-flex h-10 items-center rounded-2xl px-3 text-sm font-semibold text-brand-800"
          >
            Editar
          </Link>
        </div>
      )}
    </Card>
  );
}
