import { z } from "zod";

export const appointmentFormSchema = z.object({
  patient_id: z.string().uuid("Selecione a paciente"),
  service_id: z.string().uuid("Selecione o serviço"),
  starts_at_local: z
    .string()
    .min(1, "Informe data e hora")
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Data/hora inválida"),
  notes: z
    .string()
    .trim()
    .transform((value) => (value.length ? value : null)),
});

export const completeAppointmentSchema = z.object({
  appointment_id: z.string().uuid(),
  charged_cents: z.coerce.number().int().min(0, "Valor inválido"),
  payment_method: z.enum(["pix", "cash", "card"], {
    message: "Selecione a forma de pagamento",
  }),
});

export const appointmentStatusSchema = z.enum([
  "scheduled",
  "completed",
  "cancelled",
  "no_show",
]);
