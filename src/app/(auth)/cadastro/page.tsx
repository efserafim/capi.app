import type { Metadata } from "next";
import { AuthSplitShell } from "@/components/layout/auth-split-shell";
import { SignUpForm } from "@/features/auth/sign-up-form";

export const metadata: Metadata = {
  title: "Criar conta",
};

export default function SignUpPage() {
  return (
    <AuthSplitShell
      title="Crie sua conta"
      description="Uso individual — organize pacientes, agenda e faturamento na Capi."
      panelImage="/brand/capi-login.jpg"
      panelAlt="Capivara da Capi fazendo joinha"
    >
      <SignUpForm />
    </AuthSplitShell>
  );
}
