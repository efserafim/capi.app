import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountTools } from "@/features/admin/account-tools";
import { getAccountDetail } from "@/features/admin/queries";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils/currency";
import { formatDateTime } from "@/lib/utils/datetime";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "Detalhe da conta | Administração",
};

export default async function AdminAccountDetailPage({ params }: PageProps) {
  const { id } = await params;
  const account = await getAccountDetail(id);
  if (!account) redirect("/admin");

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link
          href="/admin"
          className="text-sm font-semibold text-brand-800 hover:underline"
        >
          ← Voltar às contas
        </Link>
        <PageHeader
          title={account.fullName || account.email}
          description={account.email}
        />
        <div className="flex flex-wrap gap-2">
          <Badge
            tone={
              account.accessStatus === "active"
                ? "success"
                : account.accessStatus === "blocked"
                  ? "danger"
                  : "warning"
            }
          >
            {account.accessStatus === "active"
              ? "Liberada"
              : account.accessStatus === "blocked"
                ? "Bloqueada"
                : "Pendente"}
          </Badge>
          <Badge tone={account.emailConfirmed ? "success" : "warning"}>
            {account.emailConfirmed
              ? "E-mail verificado"
              : "E-mail não verificado"}
          </Badge>
          {account.role === "admin" ? <Badge tone="brand">Admin</Badge> : null}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardDescription>Pacientes</CardDescription>
          <p className="mt-2 text-2xl font-semibold text-ink-900">
            {account.patientCount}
          </p>
        </Card>
        <Card>
          <CardDescription>Agendamentos</CardDescription>
          <p className="mt-2 text-2xl font-semibold text-ink-900">
            {account.appointmentCount}
          </p>
        </Card>
        <Card>
          <CardDescription>Concluídos</CardDescription>
          <p className="mt-2 text-2xl font-semibold text-ink-900">
            {account.completedCount}
          </p>
        </Card>
        <Card>
          <CardDescription>Receita registrada</CardDescription>
          <p className="mt-2 text-2xl font-semibold text-ink-900">
            {formatCurrency(account.revenueCents)}
          </p>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="space-y-3">
          <CardTitle>Dados da conta</CardTitle>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-ink-500">Telefone</dt>
              <dd className="font-medium text-ink-900">
                {account.phone || "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-500">Nome no perfil</dt>
              <dd className="font-medium text-ink-900">
                {account.clinicName || "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-500">Serviços cadastrados</dt>
              <dd className="font-medium text-ink-900">
                {account.serviceCount}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-500">Criada em</dt>
              <dd className="font-medium text-ink-900">
                {formatDateTime(account.createdAt)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-500">Último acesso</dt>
              <dd className="font-medium text-ink-900">
                {account.lastSignInAt
                  ? formatDateTime(account.lastSignInAt)
                  : "Ainda sem login"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-500">Liberada em</dt>
              <dd className="font-medium text-ink-900">
                {account.liberatedAt
                  ? formatDateTime(account.liberatedAt)
                  : "—"}
              </dd>
            </div>
            {account.accessNote ? (
              <div>
                <dt className="text-ink-500">Observação</dt>
                <dd className="mt-1 font-medium text-ink-900">
                  {account.accessNote}
                </dd>
              </div>
            ) : null}
          </dl>
        </Card>

        <AccountTools account={account} />
      </div>
    </div>
  );
}
