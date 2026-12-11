import type { Metadata } from "next";
import { AuthSplitShell } from "@/components/layout/auth-split-shell";
import { VerifyEmailForm } from "@/features/auth/verify-email-form";

export const metadata: Metadata = {
  title: "Verificar e-mail",
};

type PageProps = {
  searchParams: Promise<{ email?: string; reenviar?: string }>;
};

export default async function VerificarEmailPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const email = typeof params.email === "string" ? params.email : "";
  const needsResend = params.reenviar === "1";

  return (
    <AuthSplitShell
      eyebrow="Quase lá"
      title="Confira seu e-mail"
      description={
        needsResend
          ? "A conta foi criada, mas o primeiro e-mail pode não ter saído. Use o reenvio abaixo e confira também a caixa de spam."
          : "Enviamos um e-mail de boas-vindas com o link para verificar a conta. Depois disso, é só aguardar a liberação de uso."
      }
    >
      <VerifyEmailForm defaultEmail={email} />
    </AuthSplitShell>
  );
}
