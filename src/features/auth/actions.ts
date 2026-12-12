"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  sendPasswordResetEmail,
  sendSignupConfirmationEmail,
} from "@/features/auth/confirmation-email";
import {
  forgotPasswordSchema,
  loginSchema,
  newPasswordSchema,
  signUpSchema,
} from "@/features/auth/schemas";
import { PASSWORD_RECOVERY_COOKIE } from "@/lib/auth/recovery-cookie";
import { createServiceClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type AuthActionState = {
  error?: string;
  success?: string;
  redirectTo?: string;
};

export async function signIn(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return { error: "E-mail ou senha incorretos." };
  }

  const { ensureAccessProfile } = await import("@/features/admin/access");
  const profile = await ensureAccessProfile(
    data.user.id,
    data.user.email ?? parsed.data.email,
  );

  if (profile.role === "admin") {
    return { redirectTo: "/admin" };
  }

  const requested = String(formData.get("redirect") || "/inicio");
  const redirectTo =
    requested.startsWith("/") && !requested.startsWith("//")
      ? requested
      : "/inicio";

  return {
    redirectTo:
      profile.access_status === "active" ? redirectTo : "/aguardando-liberacao",
  };
}

export async function signUp(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signUpSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    fullName: formData.get("fullName"),
    clinicName: formData.get("clinicName"),
    phone: formData.get("phone"),
    acceptTerms: formData.get("acceptTerms"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const email = parsed.data.email.trim().toLowerCase();
  const service = createServiceClient();

  const { data, error } = await service.auth.admin.createUser({
    email,
    password: parsed.data.password,
    email_confirm: false,
    user_metadata: {
      full_name: parsed.data.fullName,
      clinic_name: parsed.data.clinicName,
      phone: parsed.data.phone,
    },
  });

  if (error || !data.user) {
    return {
      error:
        error?.message?.includes("already") || error?.message?.includes("exists")
          ? "Já existe uma conta com este e-mail."
          : "Não foi possível criar a conta. Tente outro e-mail.",
    };
  }

  try {
    const { replaceProfileRow } = await import(
      "@/features/admin/profile-write"
    );
    await replaceProfileRow(service, data.user.id, {
      full_name: parsed.data.fullName,
      clinic_name: parsed.data.clinicName,
      phone: parsed.data.phone,
      role: "user",
      access_status: "pending",
      access_note: null,
      liberated_at: null,
      liberated_by: null,
    });
  } catch {
    // Perfil pode ter sido criado pelo trigger; segue para verificação
  }

  try {
    await sendSignupConfirmationEmail(email, {
      password: parsed.data.password,
    });
  } catch {
    return {
      redirectTo: `/verificar-email?email=${encodeURIComponent(email)}&reenviar=1`,
    };
  }

  return {
    redirectTo: `/verificar-email?email=${encodeURIComponent(email)}`,
  };
}

export async function resendSignupConfirmation(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = forgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "E-mail inválido" };
  }

  try {
    await sendSignupConfirmationEmail(parsed.data.email);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Não foi possível reenviar agora.";
    return {
      error: message.includes("BREVO_API_KEY")
        ? "Falta configurar a chave da Brevo no .env.local (BREVO_API_KEY). Depois reinicie o servidor."
        : message,
    };
  }

  return {
    success:
      "Se a conta existir e ainda não estiver verificada, enviamos um novo e-mail.",
  };
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function requestPasswordReset(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = forgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  try {
    await sendPasswordResetEmail(parsed.data.email);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Não foi possível enviar agora.";
    return {
      error: message.includes("BREVO")
        ? "Falta configurar a chave da Brevo no .env.local (BREVO_API_KEY e BREVO_SENDER_EMAIL). Depois reinicie o servidor."
        : "Não foi possível enviar o link. Confira o e-mail e tente de novo.",
    };
  }

  return {
    success:
      "Se existir uma conta com este e-mail, enviamos um link para redefinir a senha. Confira a caixa de entrada e o spam.",
  };
}

export async function updatePassword(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = newPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Sessão expirada. Solicite um novo link de recuperação." };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { error: "Não foi possível atualizar a senha. Tente de novo." };
  }

  const cookieStore = await cookies();
  const fromRecoveryEmail =
    cookieStore.get(PASSWORD_RECOVERY_COOKIE)?.value === "1";

  if (fromRecoveryEmail) {
    cookieStore.delete(PASSWORD_RECOVERY_COOKIE);
    await supabase.auth.signOut();
    return {
      success: "Senha atualizada. Entre de novo com a nova senha.",
      redirectTo: "/login?reset=1",
    };
  }

  return {
    success: "Senha atualizada com sucesso.",
    redirectTo: "/configuracoes",
  };
}
