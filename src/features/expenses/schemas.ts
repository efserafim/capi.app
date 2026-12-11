import { z } from "zod";
import { parseCurrencyToCents } from "@/lib/utils/currency";

export const EXPENSE_CATEGORIES = [
  "produto",
  "aluguel",
  "marketing",
  "equipamento",
  "outro",
] as const;

export const EXPENSE_CATEGORY_LABEL: Record<
  (typeof EXPENSE_CATEGORIES)[number],
  string
> = {
  produto: "Produto",
  aluguel: "Aluguel",
  marketing: "Marketing",
  equipamento: "Equipamento",
  outro: "Outro",
};

export const expenseFormSchema = z.object({
  description: z
    .string()
    .trim()
    .min(2, "Informe a descrição")
    .max(160, "Descrição muito longa"),
  amount_cents: z.union([z.string(), z.number()]).transform((value, ctx) => {
    const cents =
      typeof value === "number"
        ? Math.round(value)
        : parseCurrencyToCents(value);
    if (cents <= 0) {
      ctx.addIssue({ code: "custom", message: "Informe um valor maior que zero" });
      return z.NEVER;
    }
    return cents;
  }),
  category: z.enum(EXPENSE_CATEGORIES),
  spent_on: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
  notes: z
    .string()
    .trim()
    .max(500, "Observação muito longa")
    .optional()
    .transform((value) => (value ? value : null)),
});

export type ExpenseFormInput = z.infer<typeof expenseFormSchema>;
