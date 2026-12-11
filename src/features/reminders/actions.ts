"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/features/patients/auth";
import { DEFAULT_WHATSAPP_TEMPLATE } from "@/features/reminders/template";

export type ReminderActionState = {
  error?: string;
  success?: string;
};

const templateSchema = z.object({
  template: z
    .string()
    .trim()
    .min(10, "Mensagem muito curta")
    .max(1000, "Mensagem muito longa"),
});

export async function updateReminderTemplate(
  _prev: ReminderActionState,
  formData: FormData,
): Promise<ReminderActionState> {
  const parsed = templateSchema.safeParse({
    template: String(formData.get("template") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const { supabase, user } = await requireUser();
  const { data: existing } = await supabase
    .from("app_settings")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("app_settings")
      .update({ whatsapp_reminder_template: parsed.data.template })
      .eq("user_id", user.id);
    if (error) return { error: "Não foi possível salvar o modelo." };
  } else {
    const { error } = await supabase.from("app_settings").insert({
      user_id: user.id,
      whatsapp_reminder_template:
        parsed.data.template || DEFAULT_WHATSAPP_TEMPLATE,
    });
    if (error) return { error: "Não foi possível salvar o modelo." };
  }

  revalidatePath("/configuracoes");
  revalidatePath("/inicio");
  revalidatePath("/agenda");
  return { success: "Modelo de lembrete atualizado." };
}
