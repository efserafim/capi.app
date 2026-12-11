import type { Metadata } from "next";
import Link from "next/link";
import { getPlatformOverview } from "@/features/admin/queries";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Visão geral | Administração",
};

export default async function AdminOverviewPage() {
  let overview = {
    totalAccounts: 0,
    pending: 0,
    active: 0,
    blocked: 0,
    verifiedEmails: 0,
    totalPatients: 0,
  };
  let loadError: string | null = null;

  try {
    overview = await getPlatformOverview();
  } catch (error) {
    loadError =
      error instanceof Error
        ? error.message
        : "Não foi possível carregar a visão geral.";
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Visão geral da plataforma"
        description="Números do site inteiro — contas e uso, sem interface de estúdio."
      />

      {loadError ? (
        <Card>
          <CardTitle>Falha ao carregar</CardTitle>
          <CardDescription>{loadError}</CardDescription>
        </Card>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <Card>
              <Badge tone="brand">Contas</Badge>
              <p className="mt-3 text-3xl font-semibold text-ink-900">
                {overview.totalAccounts}
              </p>
              <CardDescription className="mt-1">
                Cadastros no sistema
              </CardDescription>
            </Card>
            <Card>
              <Badge tone="success">Liberadas</Badge>
              <p className="mt-3 text-3xl font-semibold text-ink-900">
                {overview.active}
              </p>
              <CardDescription className="mt-1">Uso ativo</CardDescription>
            </Card>
            <Card>
              <Badge tone="warning">Pendentes</Badge>
              <p className="mt-3 text-3xl font-semibold text-ink-900">
                {overview.pending}
              </p>
              <CardDescription className="mt-1">
                Aguardando liberação
              </CardDescription>
            </Card>
            <Card>
              <Badge tone="danger">Bloqueadas</Badge>
              <p className="mt-3 text-3xl font-semibold text-ink-900">
                {overview.blocked}
              </p>
              <CardDescription className="mt-1">Acesso negado</CardDescription>
            </Card>
            <Card>
              <Badge tone="neutral">E-mails OK</Badge>
              <p className="mt-3 text-3xl font-semibold text-ink-900">
                {overview.verifiedEmails}
              </p>
              <CardDescription className="mt-1">
                Contas com e-mail verificado
              </CardDescription>
            </Card>
            <Card>
              <Badge tone="brand">Pacientes</Badge>
              <p className="mt-3 text-3xl font-semibold text-ink-900">
                {overview.totalPatients}
              </p>
              <CardDescription className="mt-1">
                Total em todas as contas
              </CardDescription>
            </Card>
          </div>

          <Card className="space-y-3">
            <CardTitle>Próximo passo</CardTitle>
            <CardDescription>
              Gerencie liberação e bloqueio na lista de contas.
            </CardDescription>
            <Link
              href="/admin"
              className="inline-flex h-11 items-center font-semibold text-brand-800"
            >
              Ir para contas →
            </Link>
          </Card>
        </>
      )}
    </div>
  );
}
