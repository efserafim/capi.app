"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  updateAccountAccess,
  type AdminActionState,
} from "@/features/admin/actions";
import { downloadAccountsCsv } from "@/features/admin/export-accounts-csv";
import type { AdminAccountRow } from "@/features/admin/queries";
import type { AccessStatus } from "@/lib/supabase/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatDateTime } from "@/lib/utils/datetime";

const initialState: AdminActionState = {};

const STATUS_LABEL: Record<AccessStatus, string> = {
  pending: "Pendente",
  active: "Liberada",
  blocked: "Bloqueada",
};

const STATUS_TONE: Record<
  AccessStatus,
  "warning" | "success" | "danger" | "neutral"
> = {
  pending: "warning",
  active: "success",
  blocked: "danger",
};

function AccessActions({
  account,
}: {
  account: AdminAccountRow;
}) {
  const [state, formAction, pending] = useActionState(
    updateAccountAccess,
    initialState,
  );
  const [note, setNote] = useState(account.accessNote ?? "");

  useEffect(() => {
    if (state.success) toast.success(state.success);
    if (state.error) toast.error(state.error);
  }, [state]);

  if (account.role === "admin") {
    return <p className="text-xs font-medium text-ink-400">Admin da plataforma</p>;
  }

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="userId" value={account.id} />
      <Input
        name="accessNote"
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="Observação (opcional)"
        className="h-10 text-sm"
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          name="accessStatus"
          value="active"
          size="sm"
          loading={pending}
          disabled={account.accessStatus === "active" && pending}
        >
          Liberar
        </Button>
        <Button
          type="submit"
          name="accessStatus"
          value="pending"
          size="sm"
          variant="secondary"
          loading={pending}
        >
          Pendente
        </Button>
        <Button
          type="submit"
          name="accessStatus"
          value="blocked"
          size="sm"
          variant="danger"
          loading={pending}
        >
          Bloquear
        </Button>
      </div>
    </form>
  );
}

export function AdminAccountsPanel({
  accounts,
}: {
  accounts: AdminAccountRow[];
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | AccessStatus>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return accounts.filter((account) => {
      if (filter !== "all" && account.accessStatus !== filter) return false;
      if (!q) return true;
      return (
        account.email.toLowerCase().includes(q) ||
        (account.fullName ?? "").toLowerCase().includes(q) ||
        (account.clinicName ?? "").toLowerCase().includes(q)
      );
    });
  }, [accounts, filter, query]);

  const counts = useMemo(() => {
    return accounts.reduce(
      (acc, account) => {
        acc[account.accessStatus] += 1;
        return acc;
      },
      { pending: 0, active: 0, blocked: 0 } as Record<AccessStatus, number>,
    );
  }, [accounts]);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Card>
          <Badge tone="warning">Pendentes</Badge>
          <p className="mt-3 text-2xl font-semibold text-ink-900">{counts.pending}</p>
        </Card>
        <Card>
          <Badge tone="success">Liberadas</Badge>
          <p className="mt-3 text-2xl font-semibold text-ink-900">{counts.active}</p>
        </Card>
        <Card>
          <Badge tone="danger">Bloqueadas</Badge>
          <p className="mt-3 text-2xl font-semibold text-ink-900">{counts.blocked}</p>
        </Card>
      </div>

      <Card className="space-y-4">
        <div>
          <CardTitle>Clientes / contas</CardTitle>
          <CardDescription>
            Cada linha é uma conta do sistema. Liberação de uso e status do
            e-mail.
          </CardDescription>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por e-mail ou nome da conta"
            className="sm:flex-1"
          />
          <select
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value as "all" | AccessStatus)
            }
            className="h-12 rounded-2xl border border-ink-200/80 bg-card px-3.5 text-sm text-ink-900 outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-600/15"
          >
            <option value="all">Todos os status</option>
            <option value="pending">Pendentes</option>
            <option value="active">Liberadas</option>
            <option value="blocked">Bloqueadas</option>
          </select>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              downloadAccountsCsv(filtered);
              toast.success("CSV baixado.");
            }}
            disabled={filtered.length === 0}
          >
            Exportar CSV
          </Button>
        </div>

        {filtered.length === 0 ? (
          <p className="text-sm text-ink-500">Nenhuma conta neste filtro.</p>
        ) : (
          <ul className="space-y-3">
            {filtered.map((account) => (
              <li
                key={account.id}
                className="rounded-[1.35rem] border border-ink-100 bg-ink-50/70 p-4"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-semibold text-ink-900">
                        {account.fullName || "Sem nome"}
                      </p>
                      <Badge tone={STATUS_TONE[account.accessStatus]}>
                        {STATUS_LABEL[account.accessStatus]}
                      </Badge>
                      <Badge tone={account.emailConfirmed ? "success" : "warning"}>
                        {account.emailConfirmed
                          ? "E-mail verificado"
                          : "E-mail não verificado"}
                      </Badge>
                      {account.role === "admin" ? (
                        <Badge tone="brand">Admin</Badge>
                      ) : null}
                    </div>
                    <p className="truncate text-sm text-ink-600">{account.email}</p>
                    <p className="text-xs text-ink-500">
                      {account.patientCount} paciente
                      {account.patientCount === 1 ? "" : "s"}
                      {account.phone ? ` · ${account.phone}` : ""}
                      {account.clinicName ? ` · ${account.clinicName}` : ""}
                    </p>
                    <p className="text-xs text-ink-400">
                      Criada em {formatDateTime(account.createdAt)}
                      {account.lastSignInAt
                        ? ` · Último acesso ${formatDateTime(account.lastSignInAt)}`
                        : " · Ainda sem login"}
                    </p>
                    {account.accessNote ? (
                      <p className="text-xs text-ink-500">
                        Obs.: {account.accessNote}
                      </p>
                    ) : null}
                    <Link
                      href={`/admin/contas/${account.id}`}
                      className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-800 hover:underline"
                    >
                      Ver detalhe e ferramentas →
                    </Link>
                  </div>
                  <div className="w-full max-w-sm">
                    <AccessActions account={account} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
