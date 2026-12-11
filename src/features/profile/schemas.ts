import { z } from "zod";
import { digitsOnly } from "@/lib/utils/phone";

export const clinicProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Informe seu nome")
    .max(120, "Nome muito longo"),
  clinicName: z
    .string()
    .trim()
    .max(120, "Nome do estúdio muito longo")
    .optional()
    .transform((value) => (value ? value : null)),
  phone: z
    .string()
    .trim()
    .optional()
    .transform((value, ctx) => {
      if (!value) return null;
      const digits = digitsOnly(value);
      if (digits.length < 10 || digits.length > 13) {
        ctx.addIssue({ code: "custom", message: "Telefone inválido" });
        return z.NEVER;
      }
      return digits;
    }),
});

export type ClinicProfileInput = z.infer<typeof clinicProfileSchema>;
