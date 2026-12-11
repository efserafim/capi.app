"use client";

import { useMemo } from "react";
import { format } from "date-fns";
import { Download } from "lucide-react";
import { PAYMENT_METHOD_LABEL } from "@/features/appointments/status-label";
import { ExpenseForm } from "@/features/expenses/expense-form";
import { ExpenseList, type ExpenseRow } from "@/features/expenses/expense-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils/currency";
import { formatDate, formatDateTime } from "@/lib/utils/datetime";

type SummaryRow = {
  id: string;
  starts_at: string;
  charged_cents: number | null;
  payment_method: string | null;
  services: { id: string; name: string } | { id: string; name: string }[] | null;
  patients: { id: string; name: string } | { id: string; name: string }[] | null;
};

type RankingItem = { name: string; count: number; revenue: number };

function relName(
  value:
    | { id: string; name: string }
    | { id: string; name: string }[]
    | null
    | undefined,
) {
  if (!value) return "";
  return Array.isArray(value) ? (value[0]?.name ?? "") : value.name;
}

export function SummaryClient({
  totalRevenue,
  prevRevenue,
  appointmentCount,
  pendingRevenue,
  totalExpenses,
  profit,
  ranking,
  rows,
  expenses,
  from,
  to,
}: {
  totalRevenue: number;
  prevRevenue: number;
  appointmentCount: number;
  pendingRevenue: number;
  totalExpenses: number;
  profit: number;
  ranking: RankingItem[];
  rows: SummaryRow[];
  expenses: ExpenseRow[];
  from: string;
  to: string;
}) {
  const delta = totalRevenue - prevRevenue;
  const deltaLabel =
    prevRevenue === 0
      ? "Sem base no mês anterior"
      : `${delta >= 0 ? "+" : ""}${formatCurrency(delta)} vs mês anterior`;
  const averageTicket =
    appointmentCount > 0 ? Math.round(totalRevenue / appointmentCount) : 0;
  const maxRankingCount = Math.max(...ranking.map((item) => item.count), 1);
  const defaultExpenseDate = format(new Date(from), "yyyy-MM-dd");

  const csv = useMemo(() => {
    const header = [
      "tipo",
      "data",
      "descricao",
      "paciente",
      "valor_centavos",
      "valor_reais",
      "pagamento_ou_categoria",
    ];
    const incomeLines = rows.map((row) => {
      const cents = row.charged_cents ?? 0;
      return [
        "receita",
        formatDateTime(row.starts_at),
        `"${relName(row.services).replaceAll('"', '""')}"`,
        `"${relName(row.patients).replaceAll('"', '""')}"`,
        String(cents),
        (cents / 100).toFixed(2).replace(".", ","),
        row.payment_method ?? "",
      ].join(";");
    });
    const expenseLines = expenses.map((expense) => {
      return [
        "despesa",
        formatDate(`${expense.spent_on}T12:00:00`),
        `"${expense.description.replaceAll('"', '""')}"`,
        "",
        String(-expense.amount_cents),
        (-expense.amount_cents / 100).toFixed(2).replace(".", ","),
        expense.category,
      ].join(";");
    });
    return [header.join(";"), ...incomeLines, ...expenseLines].join("\n");
  }, [rows, expenses]);

  function downloadCsv() {
    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `resumo-${from.slice(0, 10)}_${to.slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ink-900">
            Movimentação financeira
          </h2>
          <p className="mt-1 text-sm text-ink-500">
            Resumo de {formatDate(from)} a {formatDate(to)}
          </p>
        </div>
        <Button type="button" variant="secondary" onClick={downloadCsv}>
          <Download className="h-4 w-4" />
          Exportar extrato
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <Card>
          <Badge tone="success">Recebido</Badge>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-ink-900">
            {formatCurrency(totalRevenue)}
          </p>
          <CardDescription className="mt-1">Entradas confirmadas</CardDescription>
          <p className="mt-2 text-xs font-medium text-ink-400">{deltaLabel}</p>
        </Card>
        <Card>
          <Badge tone="warning">A receber</Badge>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-ink-900">
            {formatCurrency(pendingRevenue)}
          </p>
          <CardDescription className="mt-1">
            Agendamentos ainda abertos
          </CardDescription>
        </Card>
        <Card>
          <Badge tone="neutral">Despesas</Badge>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-ink-900">
            {formatCurrency(totalExpenses)}
          </p>
          <CardDescription className="mt-1">Saídas do período</CardDescription>
        </Card>
        <Card>
          <Badge tone={profit >= 0 ? "success" : "warning"}>Lucro</Badge>
          <p
            className={`mt-3 text-2xl font-semibold tracking-tight ${
              profit >= 0 ? "text-emerald-800" : "text-red-800"
            }`}
          >
            {formatCurrency(profit)}
          </p>
          <CardDescription className="mt-1">
            Recebido − despesas
          </CardDescription>
        </Card>
        <Card>
          <Badge tone="brand">Atendimentos</Badge>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-ink-900">
            {appointmentCount}
          </p>
          <CardDescription className="mt-1">Concluídos no período</CardDescription>
        </Card>
        <Card>
          <Badge tone="neutral">Ticket médio</Badge>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-ink-900">
            {formatCurrency(averageTicket)}
          </p>
          <CardDescription className="mt-1">
            Média por atendimento
          </CardDescription>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <CardTitle>Últimas movimentações</CardTitle>
              <CardDescription>
                Atendimentos concluídos no período filtrado
              </CardDescription>
            </div>
          </div>

          {rows.length === 0 ? (
            <p className="text-sm text-ink-500">Sem movimentações no período.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-ink-100 text-ink-400">
                    <th className="px-2 py-3 font-semibold">Descrição</th>
                    <th className="px-2 py-3 font-semibold">Data</th>
                    <th className="px-2 py-3 font-semibold">Pagamento</th>
                    <th className="px-2 py-3 font-semibold">Valor</th>
                    <th className="px-2 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {[...rows].reverse().slice(0, 12).map((row) => {
                    const method = row.payment_method;
                    const methodLabel =
                      method && method in PAYMENT_METHOD_LABEL
                        ? PAYMENT_METHOD_LABEL[
                            method as keyof typeof PAYMENT_METHOD_LABEL
                          ]
                        : "—";
                    return (
                      <tr
                        key={row.id}
                        className="border-b border-ink-50 last:border-0"
                      >
                        <td className="px-2 py-3">
                          <p className="font-medium text-ink-900">
                            {relName(row.services) || "Atendimento"}
                          </p>
                          <p className="text-xs text-ink-500">
                            {relName(row.patients) || "Paciente"}
                          </p>
                        </td>
                        <td className="px-2 py-3 whitespace-nowrap text-ink-600">
                          {formatDate(row.starts_at, "dd MMM")}
                        </td>
                        <td className="px-2 py-3 text-ink-600">{methodLabel}</td>
                        <td className="px-2 py-3 font-semibold whitespace-nowrap text-emerald-800">
                          + {formatCurrency(row.charged_cents ?? 0)}
                        </td>
                        <td className="px-2 py-3">
                          <Badge tone="success">Recebido</Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card>
          <CardTitle>Serviços mais procurados</CardTitle>
          <CardDescription>
            Ranking por quantidade no período
          </CardDescription>
          {ranking.length === 0 ? (
            <p className="mt-4 text-sm text-ink-500">Sem dados no período.</p>
          ) : (
            <ul className="mt-5 space-y-4">
              {ranking.slice(0, 6).map((item) => (
                <li key={item.name}>
                  <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                    <span className="font-semibold text-ink-900">{item.name}</span>
                    <span className="text-ink-500">{item.count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-ink-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-200 to-brand-700"
                      style={{
                        width: `${Math.max(8, (item.count / maxRankingCount) * 100)}%`,
                      }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-ink-400">
                    {formatCurrency(item.revenue)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="space-y-4">
          <div>
            <CardTitle>Registrar despesa</CardTitle>
            <CardDescription>
              Produtos, aluguel, marketing e outros custos do estúdio
            </CardDescription>
          </div>
          <ExpenseForm defaultDate={defaultExpenseDate} />
        </Card>
        <Card className="space-y-4">
          <div>
            <CardTitle>Despesas do período</CardTitle>
            <CardDescription>
              Entram no cálculo do lucro acima
            </CardDescription>
          </div>
          <ExpenseList expenses={expenses} />
        </Card>
      </div>
    </div>
  );
}
