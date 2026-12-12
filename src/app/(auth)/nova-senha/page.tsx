import type { Metadata } from "next";
import { AuthSplitShell } from "@/components/layout/auth-split-shell";
import { NewPasswordForm } from "@/features/auth/new-password-form";

export const metadata: Metadata = {
  title: "Nova senha",
};

export default function NovaSenhaPage() {
  return (
    <AuthSplitShell
      title="Crie uma nova senha"
      description="Defina a senha nova. Em seguida você entra de novo na conta — o link de e-mail não deixa a sessão aberta no app."
      panelImage="/brand/capi-estetico.jpg"
      panelAlt="Capivara da Capi relaxando em procedimento estético"
    >
      <NewPasswordForm />
    </AuthSplitShell>
  );
}
