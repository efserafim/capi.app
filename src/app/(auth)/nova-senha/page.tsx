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
      description="Use uma senha forte (8+ caracteres, maiúscula, minúscula, número e símbolo). Depois entre de novo na conta."
      panelImage="/brand/capi-estetico.jpg"
      panelAlt="Capivara da Capi relaxando em procedimento estético"
    >
      <NewPasswordForm />
    </AuthSplitShell>
  );
}
