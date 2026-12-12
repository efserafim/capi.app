import type { Metadata } from "next";
import { AuthSplitShell } from "@/components/layout/auth-split-shell";
import { LoginForm } from "@/features/auth/login-form";

export const metadata: Metadata = {
  title: "Entrar",
};

type LoginPageProps = {
  searchParams: Promise<{
    redirect?: string;
    error?: string;
    message?: string;
    reset?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const redirectTo =
    params.redirect && params.redirect.startsWith("/")
      ? params.redirect
      : "/inicio";
  const authMessage =
    params.error === "auth"
      ? params.message?.trim() ||
        "O link de confirmação expirou ou é inválido. Entre com e-mail e senha, ou peça um novo e-mail."
      : null;
  const resetOk = params.reset === "1";

  return (
    <AuthSplitShell
      title="Acesse seu estúdio"
      description="Entre para acompanhar a rotina do seu estúdio."
      panelImage="/brand/capi-coffee.jpg"
      panelAlt="Capivara da Capi tomando café"
    >
      {resetOk ? (
        <p className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800">
          Senha atualizada. Entre com o e-mail e a nova senha.
        </p>
      ) : null}
      {authMessage ? (
        <p className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800">
          {authMessage}
        </p>
      ) : null}
      <LoginForm redirectTo={redirectTo} />
    </AuthSplitShell>
  );
}
