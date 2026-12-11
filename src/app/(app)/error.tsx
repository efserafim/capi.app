"use client";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <EmptyState
      title="Não foi possível carregar esta tela"
      description="A conexão com o servidor pode ter falhado. Tente de novo em alguns segundos."
      action={
        <Button type="button" onClick={reset}>
          Tentar novamente
        </Button>
      }
    />
  );
}
