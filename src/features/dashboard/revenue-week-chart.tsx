import { formatCurrency } from "@/lib/utils/currency";
import type { WeekRevenuePoint } from "@/features/dashboard/queries";

export function RevenueWeekChart({
  points,
  total,
  prevTotal,
}: {
  points: WeekRevenuePoint[];
  total: number;
  prevTotal: number;
}) {
  const max = Math.max(...points.map((point) => point.revenue), 1);
  const delta =
    prevTotal === 0
      ? total > 0
        ? 100
        : 0
      : Math.round(((total - prevTotal) / prevTotal) * 1000) / 10;
  const positive = delta >= 0;

  return (
    <section className="rounded-[1.5rem] border border-ink-100/80 bg-card p-5 shadow-[0_10px_30px_rgba(58,42,36,0.05)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-ink-900">Faturamento</h2>
          <p className="mt-1 text-sm text-ink-500">Semana atual</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-semibold tracking-tight text-ink-900">
            {formatCurrency(total)}
          </p>
          <p
            className={`mt-1 text-sm font-medium ${positive ? "text-emerald-700" : "text-brand-800"}`}
          >
            {positive ? "+" : ""}
            {delta}% vs. semana passada
          </p>
        </div>
      </div>

      <div className="mt-8 flex h-44 items-end gap-2 sm:gap-3">
        {points.map((point) => {
          const height = Math.max(8, Math.round((point.revenue / max) * 100));
          return (
            <div
              key={point.key}
              className="flex min-w-0 flex-1 flex-col items-center gap-2"
            >
              <div className="flex h-36 w-full items-end justify-center">
                <div
                  title={formatCurrency(point.revenue)}
                  className="w-full max-w-10 rounded-t-xl bg-gradient-to-t from-brand-800 to-brand-100"
                  style={{ height: `${height}%` }}
                />
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">
                {point.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
