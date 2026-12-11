"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import {
  createService,
  updateService,
  type ServiceActionState,
} from "@/features/services/actions";
import type { Service } from "@/features/services/queries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/utils/currency";

const initialState: ServiceActionState = {};

export function ServiceForm({
  service,
  onDone,
}: {
  service?: Service;
  onDone?: () => void;
}) {
  const action = service ? updateService : createService;
  const [state, formAction, pending] = useActionState(action, initialState);

  useEffect(() => {
    if (state.success) {
      toast.success(state.success);
      onDone?.();
    }
    if (state.error) toast.error(state.error);
  }, [state, onDone]);

  const defaultPrice = service
    ? (service.price_cents / 100).toFixed(2).replace(".", ",")
    : "";

  return (
    <form action={formAction} className="space-y-4">
      {service ? <input type="hidden" name="id" value={service.id} /> : null}
      <Input
        name="name"
        label="Nome do serviço"
        placeholder="Ex.: Limpeza de pele"
        defaultValue={service?.name ?? ""}
        required
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          name="price"
          label="Valor (R$)"
          placeholder="150,00"
          defaultValue={defaultPrice}
          required
          inputMode="decimal"
          hint={service ? `Atual: ${formatCurrency(service.price_cents)}` : undefined}
        />
        <Input
          name="duration_minutes"
          type="number"
          label="Duração (minutos)"
          min={5}
          step={5}
          defaultValue={service?.duration_minutes ?? 60}
          required
        />
      </div>
      <label className="flex min-h-12 items-center gap-3 rounded-xl border border-ink-200 bg-card px-3.5 text-sm font-medium text-ink-700">
        <input
          type="checkbox"
          name="active"
          defaultChecked={service?.active ?? true}
          className="h-5 w-5 accent-brand-600"
        />
        Serviço ativo
      </label>
      <Button type="submit" loading={pending} className="w-full">
        {service ? "Salvar" : "Cadastrar serviço"}
      </Button>
    </form>
  );
}
