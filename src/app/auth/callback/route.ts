import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import {
  PASSWORD_RECOVERY_COOKIE,
  passwordRecoveryCookieOptions,
} from "@/lib/auth/recovery-cookie";
import { getAdminEmails } from "@/lib/admin-emails";
import { createClient } from "@/lib/supabase/server";

function safeNextPath(raw: string | null) {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/aguardando-liberacao";
  }
  return raw;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = safeNextPath(searchParams.get("next"));
  const supabaseError = searchParams.get("error");
  const errorDescription = searchParams.get("error_description");

  if (supabaseError) {
    const message = encodeURIComponent(
      errorDescription?.replaceAll("+", " ") ||
        "O link de confirmação expirou ou é inválido.",
    );
    return NextResponse.redirect(
      new URL(`/login?error=auth&message=${message}`, origin),
    );
  }

  const supabase = await createClient();
  let authError: string | null = null;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) authError = error.message;
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (error) authError = error.message;
  } else {
    authError = "Link incompleto. Solicite um novo e-mail de verificação.";
  }

  if (authError) {
    return NextResponse.redirect(
      new URL(
        `/login?error=auth&message=${encodeURIComponent(
          "Não foi possível confirmar o e-mail. Peça um novo link ou entre com senha.",
        )}`,
        origin,
      ),
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(
      new URL(
        `/login?error=auth&message=${encodeURIComponent(
          "Sessão não criada. Tente entrar com e-mail e senha.",
        )}`,
        origin,
      ),
    );
  }

  // Fluxo de recuperação: só a tela de nova senha (sem entrar no app).
  if (next === "/nova-senha" || type === "recovery") {
    const response = NextResponse.redirect(new URL("/nova-senha", origin));
    response.cookies.set(
      PASSWORD_RECOVERY_COOKIE,
      "1",
      passwordRecoveryCookieOptions,
    );
    return response;
  }

  const email = user.email?.trim().toLowerCase() ?? "";
  const isEnvAdmin = email && getAdminEmails().includes(email);

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, access_status")
    .eq("id", user.id)
    .maybeSingle();

  const isAdmin = isEnvAdmin || profile?.role === "admin";
  const canUse = isAdmin || profile?.access_status === "active";

  const destination = isAdmin
    ? "/admin"
    : canUse
      ? next === "/aguardando-liberacao"
        ? "/inicio"
        : next
      : "/aguardando-liberacao";

  return NextResponse.redirect(new URL(destination, origin));
}
