"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/features/patients/auth";
import { serviceFormSchema } from "@/features/services/schemas";

export type ServiceActionState = {
  error?: string;
  success?: string;
};

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function createService(
  _prev: ServiceActionState,
  formData: FormData,
): Promise<ServiceActionState> {
  const parsed = serviceFormSchema.safeParse({
    name: formString(formData, "name"),
    price_cents: formString(formData, "price"),
    duration_minutes: formString(formData, "duration_minutes"),
    active: formData.get("active") ? "true" : "false",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("services").insert({
    user_id: user.id,
    name: parsed.data.name,
    price_cents: parsed.data.price_cents,
    duration_minutes: parsed.data.duration_minutes,
    active: parsed.data.active,
  });

  if (error) {
    return { error: "Não foi possível cadastrar o serviço." };
  }

  revalidatePath("/servicos");
  revalidatePath("/agenda");
  return { success: "Serviço cadastrado." };
}

export async function updateService(
  _prev: ServiceActionState,
  formData: FormData,
): Promise<ServiceActionState> {
  const id = formString(formData, "id");
  if (!id) {
    return { error: "Serviço inválido" };
  }

  const parsed = serviceFormSchema.safeParse({
    name: formString(formData, "name"),
    price_cents: formString(formData, "price"),
    duration_minutes: formString(formData, "duration_minutes"),
    active: formData.get("active") ? "true" : "false",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("services")
    .update({
      name: parsed.data.name,
      price_cents: parsed.data.price_cents,
      duration_minutes: parsed.data.duration_minutes,
      active: parsed.data.active,
    })
    .eq("user_id", user.id)
    .eq("id", id);

  if (error) {
    return { error: "Não foi possível salvar o serviço." };
  }

  revalidatePath("/servicos");
  revalidatePath("/agenda");
  return { success: "Serviço atualizado." };
}

export async function toggleServiceActive(id: string, active: boolean) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("services")
    .update({ active })
    .eq("user_id", user.id)
    .eq("id", id);

  if (error) {
    return { error: "Não foi possível alterar o status." };
  }

  revalidatePath("/servicos");
  return { success: active ? "Serviço ativado." : "Serviço desativado." };
}
