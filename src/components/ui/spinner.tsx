import { cn } from "@/lib/utils/cn";

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-block h-6 w-6 animate-spin rounded-full border-2 border-brand-500 border-r-transparent",
        className,
      )}
      role="status"
      aria-label="Carregando"
    />
  );
}
