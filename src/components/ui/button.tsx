import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

const variants = {
  primary:
    "bg-brand-700 text-white shadow-[0_10px_24px_rgba(163,78,64,0.22)] hover:bg-brand-800",
  secondary:
    "bg-card text-ink-800 border border-ink-200 shadow-sm hover:bg-ink-50",
  ghost: "bg-transparent text-ink-700 hover:bg-ink-900/5",
  danger: "bg-red-600 text-white hover:bg-red-700 shadow-sm",
} as const;

const sizes = {
  sm: "h-10 min-h-10 px-3.5 text-sm md:h-10",
  md: "h-12 min-h-12 px-4 text-base",
  lg: "h-12 min-h-12 px-5 text-base sm:h-14 sm:min-h-14",
  icon: "h-11 w-11 min-h-11 min-w-11 p-0",
} as const;

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  loading?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 disabled:hover:translate-y-0",
          variants[variant],
          sizes[size],
          className,
        )}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <span
            className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"
            aria-hidden
          />
        ) : null}
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";
