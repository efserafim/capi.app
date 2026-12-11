import type { Metadata } from "next";
import { AuthSplitShell } from "@/components/layout/auth-split-shell";
import { ForgotPasswordForm } from "@/features/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Recuperar senha",
};

export default function RecuperarSenhaPage() {
  return (
    <AuthSplitShell
      title="Recupere sua senha"
      description="Informe seu e-mail e enviaremos um link para criar uma nova senha."
      panelImage="/brand/capi-estetico.jpg"
      panelAlt="Capivara da Capi relaxando em procedimento estético"
    >
      <ForgotPasswordForm />
    </AuthSplitShell>
  );
}
