import { z } from "zod";

export const evolutionFormSchema = z.object({
  patient_id: z.string().uuid(),
  appointment_id: z
    .string()
    .transform((value) => value.trim())
    .transform((value) => (value.length ? value : null))
    .refine((value) => value === null || z.string().uuid().safeParse(value).success, {
      message: "Agendamento inválido",
    }),
  service_id: z
    .string()
    .transform((value) => value.trim())
    .transform((value) => (value.length ? value : null))
    .refine((value) => value === null || z.string().uuid().safeParse(value).success, {
      message: "Serviço inválido",
    }),
  performed_at_local: z
    .string()
    .min(1, "Informe a data")
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Data inválida"),
  procedure_description: z
    .string()
    .trim()
    .min(3, "Descreva o procedimento"),
  products_used: z
    .string()
    .trim()
    .transform((value) => (value.length ? value : null)),
  notes: z
    .string()
    .trim()
    .transform((value) => (value.length ? value : null)),
  next_steps: z
    .string()
    .trim()
    .transform((value) => (value.length ? value : null)),
});
