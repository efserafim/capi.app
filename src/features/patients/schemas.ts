import { z } from "zod";
import { isValidCpf } from "@/lib/utils/cpf";
import { digitsOnly } from "@/lib/utils/phone";

const optionalText = z
  .string()
  .trim()
  .transform((value) => (value.length ? value : null));

export const patientFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Informe o nome")
    .max(120, "Nome muito longo"),
  phone: z
    .string()
    .trim()
    .min(1, "Informe o telefone/WhatsApp")
    .transform((value) => digitsOnly(value))
    .refine((value) => value.length >= 10 && value.length <= 13, {
      message: "Telefone inválido",
    }),
  birth_date: z
    .string()
    .trim()
    .transform((value) => (value.length ? value : null))
    .refine((value) => value === null || /^\d{4}-\d{2}-\d{2}$/.test(value), {
      message: "Data de nascimento inválida",
    }),
  cpf: z
    .string()
    .trim()
    .transform((value) => {
      const digits = digitsOnly(value);
      return digits.length ? digits : null;
    })
    .refine((value) => value === null || isValidCpf(value), {
      message: "CPF inválido",
    }),
  email: z
    .string()
    .trim()
    .transform((value) => (value.length ? value : null))
    .refine(
      (value) => value === null || z.string().email().safeParse(value).success,
      { message: "E-mail inválido" },
    ),
  address: optionalText,
  notes: optionalText,
  status: z.enum(["active", "inactive"]),
});

export type PatientFormInput = z.infer<typeof patientFormSchema>;

export const anamnesisFormSchema = z.object({
  patientId: z.string().uuid(),
  answers: z.record(z.string(), z.string()),
});

export const patientIdSchema = z.object({
  patientId: z.string().uuid("Paciente inválido"),
});
