"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  createEvolution,
  type EvolutionActionState,
} from "@/features/evolutions/actions";
import type { Service } from "@/features/services/queries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { isoToSaoPauloLocalInput } from "@/features/appointments/datetime";

const initialState: EvolutionActionState = {};

export function EvolutionForm({
  patientId,
  services,
  appointmentId,
  onDone,
}: {
  patientId: string;
  services: Service[];
  appointmentId?: string;
  onDone?: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    createEvolution,
    initialState,
  );
  const [beforeName, setBeforeName] = useState("");
  const [afterName, setAfterName] = useState("");

  useEffect(() => {
    if (state.success) {
      toast.success(state.success);
      onDone?.();
    }
    if (state.error) toast.error(state.error);
  }, [state, onDone]);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="patient_id" value={patientId} />
      <input type="hidden" name="appointment_id" value={appointmentId ?? ""} />

      <Input
        name="performed_at_local"
        type="datetime-local"
        label="Data do atendimento"
        required
        defaultValue={isoToSaoPauloLocalInput(new Date().toISOString())}
      />

      <Select name="service_id" label="Serviço realizado" defaultValue="">
        <option value="">Não informado</option>
        {services.map((service) => (
          <option key={service.id} value={service.id}>
            {service.name}
          </option>
        ))}
      </Select>

      <Textarea
        name="procedure_description"
        label="Descrição do procedimento"
        required
        placeholder="O que foi realizado neste atendimento"
      />
      <Textarea
        name="products_used"
        label="Produtos utilizados"
        placeholder="Marcas, ativos, protocolos..."
      />
      <Textarea name="notes" label="Observações" />
      <Textarea name="next_steps" label="Próxima conduta" />

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink-700">
          Foto antes
          <input
            type="file"
            name="photo_before"
            accept="image/jpeg,image/png,image/webp"
            className="block w-full text-sm"
            onChange={(event) =>
              setBeforeName(event.target.files?.[0]?.name ?? "")
            }
          />
          {beforeName ? (
            <span className="text-xs text-ink-500">{beforeName}</span>
          ) : null}
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink-700">
          Foto depois
          <input
            type="file"
            name="photo_after"
            accept="image/jpeg,image/png,image/webp"
            className="block w-full text-sm"
            onChange={(event) =>
              setAfterName(event.target.files?.[0]?.name ?? "")
            }
          />
          {afterName ? (
            <span className="text-xs text-ink-500">{afterName}</span>
          ) : null}
        </label>
      </div>

      <Button type="submit" size="lg" loading={pending} className="w-full">
        Salvar evolução
      </Button>
    </form>
  );
}
