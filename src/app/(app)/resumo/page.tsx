import type { Metadata } from "next";
import { endOfMonth, format, startOfMonth } from "date-fns";
import { PageHeader } from "@/components/layout/page-header";
import { getMonthSummary } from "@/features/dashboard/queries";
import { SummaryClient } from "@/features/summary/summary-client";
import { nowInSaoPaulo } from "@/lib/utils/datetime";

export const metadata: Metadata = {
  title: "Financeiro",
};

type PageProps = {
  searchParams: Promise<{ from?: string; to?: string }>;
};

export default async function ResumoPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const now = nowInSaoPaulo();
  const from = params.from ?? format(startOfMonth(now), "yyyy-MM-dd");
  const to = params.to ?? format(endOfMonth(now), "yyyy-MM-dd");

  const summary = await getMonthSummary({ from, to });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financeiro"
        description="Recebimentos, despesas, lucro e extrato do período."
      />

      <form className="flex flex-col gap-3 rounded-[1.35rem] border border-ink-100/80 bg-card p-4 shadow-card sm:flex-row sm:items-end sm:p-5">
        <label className="flex flex-1 flex-col gap-1.5 text-sm font-medium text-ink-700">
          De
          <input
            type="date"
            name="from"
            defaultValue={from}
            className="h-12 rounded-2xl border border-ink-200/80 bg-card px-3.5 text-base text-ink-900 outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-600/15"
          />
        </label>
        <label className="flex flex-1 flex-col gap-1.5 text-sm font-medium text-ink-700">
          Até
          <input
            type="date"
            name="to"
            defaultValue={to}
            className="h-12 rounded-2xl border border-ink-200/80 bg-card px-3.5 text-base text-ink-900 outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-600/15"
          />
        </label>
        <button
          type="submit"
          className="h-12 rounded-2xl bg-brand-700 px-5 font-semibold text-white shadow-[0_10px_24px_rgba(163,78,64,0.22)] hover:bg-brand-800"
        >
          Filtrar
        </button>
      </form>

      <SummaryClient
        totalRevenue={summary.totalRevenue}
        prevRevenue={summary.prevRevenue}
        pendingRevenue={summary.pendingRevenue}
        totalExpenses={summary.totalExpenses}
        profit={summary.profit}
        appointmentCount={summary.appointmentCount}
        ranking={summary.ranking}
        rows={summary.rows as never}
        expenses={summary.expenses}
        from={summary.from}
        to={summary.to}
      />
    </div>
  );
}
