/** Miniaturas HTML/CSS dos recursos — decorativas (aria-hidden). */

export function AgendaMini() {
  const days = ["S", "T", "Q", "Q", "S", "S", "D"];
  const cells = [
    0, 1, 0, 2, 1, 0, 0, 1, 0, 1, 0, 2, 1, 0, 0, 2, 0, 1, 0, 0, 1,
  ];

  return (
    <div
      aria-hidden
      className="lp-feature-icon rounded-[var(--lp-radius-sm)] border border-ink-100/80 bg-ink-50 p-2.5 dark:border-ink-200"
    >
      <div className="mb-1.5 grid grid-cols-7 gap-1">
        {days.map((day, i) => (
          <span
            key={`${day}-${i}`}
            className="text-center text-[8px] font-semibold text-ink-400"
          >
            {day}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((tone, i) => (
          <span
            key={i}
            className={
              tone === 2
                ? "aspect-square rounded-sm bg-brand-700/90"
                : tone === 1
                  ? "aspect-square rounded-sm bg-brand-200"
                  : "aspect-square rounded-sm bg-ink-100 dark:bg-ink-200"
            }
          />
        ))}
      </div>
    </div>
  );
}

export function PatientsMini() {
  return (
    <div
      aria-hidden
      className="lp-feature-icon rounded-[var(--lp-radius-sm)] border border-ink-100/80 bg-ink-50 p-2.5 dark:border-ink-200"
    >
      <div className="flex items-center gap-2.5">
        <span className="h-9 w-9 shrink-0 rounded-full bg-gradient-to-br from-brand-200 to-brand-700" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <span className="block h-2 w-[75%] max-w-[7rem] rounded-full bg-ink-300/80" />
          <span className="block h-1.5 w-[50%] max-w-[4.5rem] rounded-full bg-ink-200" />
        </div>
      </div>
      <div className="mt-2.5 space-y-1.5 rounded-lg bg-card p-2 shadow-sm">
        <span className="block h-1.5 w-full rounded-full bg-ink-100 dark:bg-ink-200" />
        <span className="block h-1.5 w-[85%] rounded-full bg-ink-100 dark:bg-ink-200" />
        <span className="block h-1.5 w-[60%] rounded-full bg-brand-100" />
      </div>
    </div>
  );
}

export function FinanceMini() {
  const bars = [40, 62, 48, 78, 56, 88, 70];

  return (
    <div
      aria-hidden
      className="lp-feature-icon rounded-[var(--lp-radius-sm)] border border-ink-100/80 bg-ink-50 p-2.5 dark:border-ink-200"
    >
      <div className="mb-2 flex items-end justify-between">
        <span className="h-1.5 w-10 rounded-full bg-ink-300/80" />
        <span className="h-1.5 w-8 rounded-full bg-brand-200" />
      </div>
      <div className="flex h-14 items-end gap-1">
        {bars.map((h, i) => (
          <span
            key={i}
            className="flex-1 rounded-t-sm bg-gradient-to-t from-brand-700 to-brand-200"
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
    </div>
  );
}
