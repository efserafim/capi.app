import { Spinner } from "@/components/ui/spinner";

export default function AppLoading() {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3">
      <Spinner className="h-8 w-8 text-brand-700" />
      <p className="text-sm font-medium text-ink-500">Carregando…</p>
    </div>
  );
}
