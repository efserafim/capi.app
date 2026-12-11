"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requirePlatformAdmin } from "@/features/admin/auth";
import { replaceProfileRow } from "@/features/admin/profile-write";
import {
  accountIdSchema,
  createAccountSchema,
  updateAccessSchema,
} from "@/features/admin/schemas";
import { sendSignupConfirmationEmail } from "@/features/auth/confirmation-email";
import { createServiceClient } from "@/lib/supabase/admin";

export type AdminActionState = {
  error?: string;
  success?: string;
  tempPassword?: string;
};

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function revalidateAdmin(userId?: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/visao-geral");
  if (userId) {
    revalidatePath(`/admin/contas/${userId}`);
  }
}

export async function updateAccountAccess(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = updateAccessSchema.safeParse({
    userId: formString(formData, "userId"),
    accessStatus: formString(formData, "accessStatus"),
    accessNote: formString(formData, "accessNote"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const { admin } = await requirePlatformAdmin();

  if (parsed.data.userId === admin.id) {
    return { error: "Você não pode alterar o próprio acesso por aqui." };
  }

  const service = createServiceClient();
  const { data: target } = await service
    .from("profiles")
    .select("role")
    .eq("id", parsed.data.userId)
    .maybeSingle();

  if (target?.role === "admin") {
    return { error: "Não é possível alterar o acesso de outro admin aqui." };
  }

  try {
    await replaceProfileRow(service, parsed.data.userId, {
      access_status: parsed.data.accessStatus,
      access_note: parsed.data.accessNote,
      liberated_at:
        parsed.data.accessStatus === "active"
          ? new Date().toISOString()
          : null,
      liberated_by:
        parsed.data.accessStatus === "active" ? admin.id : null,
    });
  } catch {
    return { error: "Não foi possível atualizar a liberação." };
  }

  revalidateAdmin(parsed.data.userId);
  return { success: "Acesso atualizado." };
}

export async function createPlatformAccount(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = createAccountSchema.safeParse({
    email: formString(formData, "email"),
    fullName: formString(formData, "fullName"),
    password: formString(formData, "password"),
    liberate: formData.get("liberate") ? "true" : "false",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const { admin } = await requirePlatformAdmin();
  const service = createServiceClient();

  const email = parsed.data.email.trim().toLowerCase();
  const { data, error } = await service.auth.admin.createUser({
    email,
    password: parsed.data.password,
    email_confirm: false,
    user_metadata: { full_name: parsed.data.fullName },
  });

  if (error || !data.user) {
    return {
      error:
        error?.message?.includes("already") || error?.message?.includes("exists")
          ? "Já existe uma conta com este e-mail."
          : "Não foi possível criar a conta.",
    };
  }

  try {
    await replaceProfileRow(service, data.user.id, {
      full_name: parsed.data.fullName,
      role: "user",
      access_status: parsed.data.liberate ? "active" : "pending",
      liberated_at: parsed.data.liberate ? new Date().toISOString() : null,
      liberated_by: parsed.data.liberate ? admin.id : null,
      access_note: null,
    });
  } catch {
    return {
      error:
        "Conta criada no Auth, mas o perfil falhou. Atualize a liberação manualmente.",
    };
  }

  let emailNote = "E-mail de boas-vindas e verificação enviado.";
  try {
    await sendSignupConfirmationEmail(email, {
      password: parsed.data.password,
    });
  } catch {
    emailNote =
      "Conta ok, mas o e-mail de verificação falhou — use o reenvio no detalhe ou peça à cliente.";
  }

  revalidateAdmin(data.user.id);
  return {
    success: parsed.data.liberate
      ? `Conta criada e liberada. ${emailNote}`
      : `Conta criada como pendente. ${emailNote}`,
  };
}

export async function resetAccountPassword(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = accountIdSchema.safeParse({
    userId: formString(formData, "userId"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Conta inválida" };
  }

  const { admin } = await requirePlatformAdmin();
  if (parsed.data.userId === admin.id) {
    return { error: "Use Configurações / Nova senha para a sua própria conta." };
  }

  const tempPassword = `Capi${Math.random().toString(36).slice(2, 8)}!`;
  const service = createServiceClient();
  const { error } = await service.auth.admin.updateUserById(parsed.data.userId, {
    password: tempPassword,
  });

  if (error) {
    return { error: "Não foi possível redefinir a senha." };
  }

  revalidateAdmin(parsed.data.userId);
  return {
    success: "Senha temporária gerada. Copie e envie ao cliente.",
    tempPassword,
  };
}

export async function confirmAccountEmail(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = accountIdSchema.safeParse({
    userId: formString(formData, "userId"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Conta inválida" };
  }

  await requirePlatformAdmin();
  const service = createServiceClient();
  const { error } = await service.auth.admin.updateUserById(parsed.data.userId, {
    email_confirm: true,
  });

  if (error) {
    return { error: "Não foi possível marcar o e-mail como verificado." };
  }

  revalidateAdmin(parsed.data.userId);
  return { success: "E-mail marcado como verificado." };
}

export async function resendAccountVerification(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = accountIdSchema.safeParse({
    userId: formString(formData, "userId"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Conta inválida" };
  }

  await requirePlatformAdmin();
  const service = createServiceClient();
  const { data, error } = await service.auth.admin.getUserById(parsed.data.userId);

  if (error || !data.user?.email) {
    return { error: "Conta não encontrada." };
  }

  if (data.user.email_confirmed_at) {
    return { error: "Este e-mail já está verificado." };
  }

  try {
    await sendSignupConfirmationEmail(data.user.email);
  } catch {
    return { error: "Não foi possível reenviar o e-mail de verificação." };
  }

  revalidateAdmin(parsed.data.userId);
  return { success: "E-mail de verificação reenviado." };
}

export async function deletePlatformAccount(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = accountIdSchema.safeParse({
    userId: formString(formData, "userId"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Conta inválida" };
  }

  const { admin } = await requirePlatformAdmin();
  if (parsed.data.userId === admin.id) {
    return { error: "Você não pode excluir a própria conta." };
  }

  const service = createServiceClient();
  const { data: target } = await service
    .from("profiles")
    .select("role")
    .eq("id", parsed.data.userId)
    .maybeSingle();

  if (target?.role === "admin") {
    return { error: "Não é possível excluir outra conta admin." };
  }

  const { error } = await service.auth.admin.deleteUser(parsed.data.userId);
  if (error) {
    return {
      error:
        error.message ||
        "Não foi possível excluir a conta. Tente de novo em instantes.",
    };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/visao-geral");
  // Sai da página de detalhe antes dela virar 404
  redirect("/admin");
}
