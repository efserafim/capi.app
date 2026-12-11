import type { Metadata } from "next";
import { AdminAccountsPanel } from "@/features/admin/admin-accounts-panel";
import { CreateAccountForm } from "@/features/admin/create-account-form";
import { listPlatformAccounts } from "@/features/admin/queries";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Contas | Administração",
};

export default async function AdminAccountsPage() {
  let accounts: Awaited<ReturnType<typeof listPlatformAccounts>> = [];
  let loadError: string | null = null;

  try {
    accounts = await listPlatformAccounts();
  } catch (error) {
    loadError =
      error instanceof Error
        ? error.message
        : "Não foi possível carregar as contas.";
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Contas do site"
        description="Criar, liberar, resetar senha, exportar e excluir contas da plataforma."
      />

      {loadError ? (
        <Card className="space-y-2">
          <CardTitle>Não foi possível carregar</CardTitle>
          <CardDescription>{loadError}</CardDescription>
          <p className="text-sm text-ink-500">
            Confira <code className="text-ink-800">SUPABASE_SERVICE_ROLE_KEY</code>{" "}
            no <code className="text-ink-800">.env.local</code> e reinicie o
            servidor.
          </p>
        </Card>
      ) : (
        <>
          <Card className="space-y-4">
            <div>
              <CardTitle>Criar conta</CardTitle>
              <CardDescription>
                Abre acesso para uma profissional nova, com senha inicial.
              </CardDescription>
            </div>
            <div className="max-w-xl">
              <CreateAccountForm />
            </div>
          </Card>
          <AdminAccountsPanel accounts={accounts} />
        </>
      )}
    </div>
  );
}
