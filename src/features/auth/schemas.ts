import { z } from "zod";
import { digitsOnly } from "@/lib/utils/phone";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Informe o e-mail")
    .email("E-mail inválido"),
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
});

export const signUpSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Informe seu nome")
      .max(120, "Nome muito longo"),
    clinicName: z
      .string()
      .trim()
      .min(2, "Informe o nome do estúdio")
      .max(120, "Nome do estúdio muito longo"),
    phone: z
      .string()
      .trim()
      .min(1, "Informe o WhatsApp")
      .transform((value, ctx) => {
        const digits = digitsOnly(value);
        if (digits.length < 10 || digits.length > 13) {
          ctx.addIssue({ code: "custom", message: "WhatsApp inválido" });
          return z.NEVER;
        }
        return digits;
      }),
    email: z
      .string()
      .trim()
      .min(1, "Informe o e-mail")
      .email("E-mail inválido"),
    password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
    confirmPassword: z.string().min(6, "Confirme a senha"),
    acceptTerms: z
      .union([z.literal("on"), z.literal("true"), z.boolean()])
      .refine((value) => value === true || value === "on" || value === "true", {
        message: "Aceite os termos para continuar",
      }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Informe o e-mail")
    .email("E-mail inválido"),
});

export const newPasswordSchema = z
  .object({
    password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
    confirmPassword: z.string().min(6, "Confirme a senha"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type NewPasswordInput = z.infer<typeof newPasswordSchema>;
