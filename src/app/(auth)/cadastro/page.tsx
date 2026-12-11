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
      description="Preencha seus dados e do estúdio para começar a organizar pacientes, agenda e faturamento."
      panelImage="/brand/capi-login.jpg"
      panelAlt="Capivara da Capi fazendo joinha"
    >
      <SignUpForm />
    </AuthSplitShell>
  );
}
