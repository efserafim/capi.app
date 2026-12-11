"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import {
  createAppointment,
  updateAppointment,
  type AppointmentActionState,
} from "@/features/appointments/actions";
import { isoToSaoPauloLocalInput } from "@/features/appointments/datetime";
import type { AppointmentWithRelations } from "@/features/appointments/queries";
import type { Patient } from "@/features/patients/queries";
import type { Service } from "@/features/services/queries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency } from "@/lib/utils/currency";

const initialState: AppointmentActionState = {};

type AppointmentFormProps = {
  patients: Patient[];
  services: Service[];
  appointment?: AppointmentWithRelations;
  defaultPatientId?: string;
  defaultStartsAtLocal?: string;
  onSuccess?: () => void;
};

export function AppointmentForm({
  patients,
  services,
  appointment,
  defaultPatientId,
  defaultStartsAtLocal,
  onSuccess,
}: AppointmentFormProps) {
  const action = appointment ? updateAppointment : createAppointment;
  const [state, formAction, pending] = useActionState(action, initialState);

  useEffect(() => {
    if (state.error) toast.error(state.error);
    if (state.success) {
      toast.success(state.success);
      onSuccess?.();
    }
  }, [state, onSuccess]);

  const activeServices = services.filter(
    (service) => service.active || service.id === appointment?.service_id,
  );

  return (
    <form action={formAction} className="space-y-4">
      {appointment ? (
        <input type="hidden" name="id" value={appointment.id} />
      ) : null}

      <Select
        name="patient_id"
        label="Paciente"
        required
        defaultValue={
          appointment?.patient_id ?? defaultPatientId ?? patients[0]?.id ?? ""
        }
      >
        <option value="" disabled>
          Selecione
        </option>
        {patients.map((patient) => (
          <option key={patient.id} value={patient.id}>
            {patient.name}
          </option>
        ))}
      </Select>

      <Select
        name="service_id"
        label="Serviço"
        required
        defaultValue={appointment?.service_id ?? activeServices[0]?.id ?? ""}
      >
        <option value="" disabled>
          Selecione
        </option>
        {activeServices.map((service) => (
          <option key={service.id} value={service.id}>
            {service.name} · {formatCurrency(service.price_cents)} ·{" "}
            {service.duration_minutes} min
          </option>
        ))}
      </Select>

      <Input
        name="starts_at_local"
        type="datetime-local"
        label="Data e horário"
        required
        defaultValue={
          appointment
            ? isoToSaoPauloLocalInput(appointment.starts_at)
            : (defaultStartsAtLocal ?? "")
        }
      />

      <Textarea
        name="notes"
        label="Observações"
        placeholder="Preferências, avisos..."
        defaultValue={appointment?.notes ?? ""}
      />

      <Button type="submit" size="lg" loading={pending} className="w-full">
        {appointment ? "Salvar alterações" : "Agendar"}
      </Button>
    </form>
  );
}
