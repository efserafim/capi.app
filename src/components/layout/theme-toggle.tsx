"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { cn } from "@/lib/utils/cn";

type ThemeToggleProps = {
  className?: string;
  compact?: boolean;
};

export function ThemeToggle({ className, compact = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Ativar modo claro" : "Ativar modo noturno"}
      title={isDark ? "Modo claro" : "Modo noturno"}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-2xl border border-brand-100 bg-brand-50/80 text-brand-800 shadow-sm transition hover:bg-brand-100 active:scale-[0.98]",
        compact
          ? "h-11 w-11"
          : "h-11 w-full justify-start px-3.5 text-sm font-semibold",
        className,
      )}
    >
      {isDark ? (
        <Sun className="h-4 w-4 stroke-[1.75]" aria-hidden />
      ) : (
        <Moon className="h-4 w-4 stroke-[1.75]" aria-hidden />
      )}
      {compact ? null : (
        <span>{isDark ? "Modo claro" : "Modo noturno"}</span>
      )}
    </button>
  );
}
