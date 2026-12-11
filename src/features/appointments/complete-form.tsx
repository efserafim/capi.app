"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import {
  completeAppointment,
  type AppointmentActionState,
} from "@/features/appointments/actions";
import type { AppointmentWithRelations } from "@/features/appointments/queries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import Link from "next/link";

const initialState: AppointmentActionState = {};

export function CompleteAppointmentForm({
  appointment,
  onCancel,
}: {
  appointment: AppointmentWithRelations;
  onCancel: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    completeAppointment,
    initialState,
  );

  useEffect(() => {
    if (state.error) toast.error(state.error);
    if (state.success) toast.success(state.success);
  }, [state]);

  const defaultPrice = (
    (appointment.charged_cents ??
      appointment.services?.price_cents ??
      0) / 100
  )
    .toFixed(2)
    .replace(".", ",");

  return (
    <div className="space-y-3 rounded-xl border border-ink-100 bg-ink-50/60 p-3">
      <form action={formAction} className="space-y-3">
        <input type="hidden" name="appointment_id" value={appointment.id} />
        <Input
          name="charged"
          label="Valor cobrado (R$)"
          defaultValue={defaultPrice}
          required
        />
        <Select
          name="payment_method"
          label="Forma de pagamento"
          required
          defaultValue="pix"
        >
          <option value="pix">Pix</option>
          <option value="cash">Dinheiro</option>
          <option value="card">Cartão</option>
        </Select>
        <div className="flex gap-2">
          <Button type="submit" loading={pending}>
            Confirmar conclusão
          </Button>
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </form>

      {state.offerEvolution ? (
        <p className="text-sm text-brand-800">
          Deseja registrar a evolução?{" "}
          <Link
            href={`/pacientes/${state.offerEvolution.patientId}/evolucao?appointmentId=${state.offerEvolution.appointmentId}`}
            className="font-semibold underline"
          >
            Criar evolução
          </Link>
        </p>
      ) : null}
    </div>
  );
}
