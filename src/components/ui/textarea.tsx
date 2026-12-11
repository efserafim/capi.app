import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  error?: string;
  hint?: string;
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const inputId = id ?? props.name;

    return (
      <label className="flex w-full flex-col gap-1.5">
        {label ? (
          <span className="text-sm font-medium text-ink-700">{label}</span>
        ) : null}
        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            "min-h-28 w-full rounded-2xl border border-ink-200/80 bg-card px-3.5 py-3 text-base text-ink-900 outline-none transition placeholder:text-ink-400 focus:border-brand-600 focus:ring-4 focus:ring-brand-600/15",
            error && "border-red-400 focus:border-red-500 focus:ring-red-500/15",
            className,
          )}
          {...props}
        />
        {error ? <span className="text-sm text-red-600">{error}</span> : null}
        {!error && hint ? (
          <span className="text-sm text-ink-500">{hint}</span>
        ) : null}
      </label>
    );
  },
);

Textarea.displayName = "Textarea";
