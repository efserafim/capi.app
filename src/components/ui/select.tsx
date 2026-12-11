import { forwardRef, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  error?: string;
  hint?: string;
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, hint, id, children, ...props }, ref) => {
    const inputId = id ?? props.name;

    return (
      <label className="flex w-full flex-col gap-1.5">
        {label ? (
          <span className="text-sm font-medium text-ink-700">{label}</span>
        ) : null}
        <select
          ref={ref}
          id={inputId}
          className={cn(
            "h-12 w-full rounded-2xl border border-ink-200/80 bg-card px-3.5 text-base text-ink-900 outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-600/15",
            error && "border-red-400 focus:border-red-500 focus:ring-red-500/15",
            className,
          )}
          {...props}
        >
          {children}
        </select>
        {error ? <span className="text-sm text-red-600">{error}</span> : null}
        {!error && hint ? (
          <span className="text-sm text-ink-500">{hint}</span>
        ) : null}
      </label>
    );
  },
);

Select.displayName = "Select";
