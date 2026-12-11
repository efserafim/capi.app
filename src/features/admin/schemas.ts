import { z } from "zod";

export const accessStatusSchema = z.enum(["pending", "active", "blocked"]);

export const updateAccessSchema = z.object({
  userId: z.string().uuid("Conta inválida"),
  accessStatus: accessStatusSchema,
  accessNote: z
    .string()
    .trim()
    .max(280, "Observação muito longa")
    .optional()
    .transform((value) => (value ? value : null)),
});

export const createAccountSchema = z.object({
  email: z.string().trim().email("E-mail inválido"),
  fullName: z
    .string()
    .trim()
    .min(2, "Informe o nome")
    .max(120, "Nome muito longo"),
  password: z
    .string()
    .min(6, "Senha com pelo menos 6 caracteres")
    .max(72, "Senha muito longa"),
  liberate: z
    .union([z.boolean(), z.string()])
    .transform((value) => value === true || value === "true" || value === "on"),
});

export const accountIdSchema = z.object({
  userId: z.string().uuid("Conta inválida"),
});

export type UpdateAccessInput = z.infer<typeof updateAccessSchema>;
export type CreateAccountInput = z.infer<typeof createAccountSchema>;
