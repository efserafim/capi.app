"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/features/patients/auth";
import { expenseFormSchema } from "@/features/expenses/schemas";

export type ExpenseActionState = {
  error?: string;
  success?: string;
};

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function createExpense(
  _prev: ExpenseActionState,
  formData: FormData,
): Promise<ExpenseActionState> {
  const parsed = expenseFormSchema.safeParse({
    description: formString(formData, "description"),
    amount_cents: formString(formData, "amount"),
    category: formString(formData, "category"),
    spent_on: formString(formData, "spent_on"),
    notes: formString(formData, "notes"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("expenses").insert({
    user_id: user.id,
    description: parsed.data.description,
    amount_cents: parsed.data.amount_cents,
    category: parsed.data.category,
    spent_on: parsed.data.spent_on,
    notes: parsed.data.notes,
  });

  if (error) {
    return { error: "Não foi possível registrar a despesa." };
  }

  revalidatePath("/resumo");
  return { success: "Despesa registrada." };
}

export async function deleteExpense(
  _prev: ExpenseActionState,
  formData: FormData,
): Promise<ExpenseActionState> {
  const id = formString(formData, "id");
  if (!id) {
    return { error: "Despesa inválida" };
  }

  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("expenses")
    .delete()
    .eq("user_id", user.id)
    .eq("id", id);

  if (error) {
    return { error: "Não foi possível excluir a despesa." };
  }

  revalidatePath("/resumo");
  return { success: "Despesa excluída." };
}
