import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

const tones = {
  success: "bg-emerald-500/15 text-emerald-800",
  warning: "bg-gold-100 text-ink-800",
  danger: "bg-red-500/15 text-red-700",
  neutral: "bg-ink-100 text-ink-700",
  brand: "bg-brand-50 text-brand-800",
} as const;

export function Badge({
  className,
  tone = "neutral",
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: keyof typeof tones }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
