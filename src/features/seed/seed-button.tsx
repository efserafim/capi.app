"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { seedDemoData } from "@/features/seed/actions";
import { Button } from "@/components/ui/button";

export function SeedButton() {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="secondary"
      loading={pending}
      onClick={() => {
        startTransition(async () => {
          const result = await seedDemoData();
          if (result.error) toast.error(result.error);
          else toast.success(result.success);
        });
      }}
    >
      Carregar dados de exemplo
    </Button>
  );
}
