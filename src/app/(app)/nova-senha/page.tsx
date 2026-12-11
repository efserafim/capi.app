import type { Metadata } from "next";
import { NewPasswordForm } from "@/features/auth/new-password-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Nova senha",
};

export default function NovaSenhaPage() {
  return (
    <div className="mx-auto max-w-lg space-y-6">
      <PageHeader
        title="Nova senha"
        description="Defina uma senha nova para continuar acessando o Capi."
      />
      <Card className="space-y-4">
        <div>
          <CardTitle>Atualizar acesso</CardTitle>
          <CardDescription>
            Use pelo menos 6 caracteres. Depois você volta para o início.
          </CardDescription>
        </div>
        <NewPasswordForm />
      </Card>
    </div>
  );
}
