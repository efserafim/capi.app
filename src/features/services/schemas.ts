import { z } from "zod";
import { parseCurrencyToCents } from "@/lib/utils/currency";

export const serviceFormSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome").max(120),
  price_cents: z.union([z.string(), z.number()]).transform((value, ctx) => {
    const cents =
      typeof value === "number"
        ? Math.round(value)
        : parseCurrencyToCents(value);
    if (cents < 0) {
      ctx.addIssue({ code: "custom", message: "Valor inválido" });
      return z.NEVER;
    }
    return cents;
  }),
  duration_minutes: z.coerce
    .number()
    .int()
    .min(5, "Duração mínima: 5 minutos")
    .max(480, "Duração máxima: 8 horas"),
  active: z
    .union([z.boolean(), z.string()])
    .transform((value) => value === true || value === "true" || value === "on"),
});

export type ServiceFormInput = z.infer<typeof serviceFormSchema>;
