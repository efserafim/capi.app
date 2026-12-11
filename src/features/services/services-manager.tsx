"use client";

import { useState, useTransition } from "react";
import { Pencil, Plus, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { toggleServiceActive } from "@/features/services/actions";
import { ServiceForm } from "@/features/services/service-form";
import type { Service } from "@/features/services/queries";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatCurrency } from "@/lib/utils/currency";

export function ServicesManager({ services }: { services: Service[] }) {
  const [mode, setMode] = useState<"list" | "create" | "edit">("list");
  const [editing, setEditing] = useState<Service | null>(null);
  const [pending, startTransition] = useTransition();

  if (mode === "create") {
    return (
      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-ink-900">Novo serviço</h2>
          <Button variant="ghost" type="button" onClick={() => setMode("list")}>
            Voltar
          </Button>
        </div>
        <ServiceForm onDone={() => setMode("list")} />
      </Card>
    );
  }

  if (mode === "edit" && editing) {
    return (
      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-ink-900">Editar serviço</h2>
          <Button
            variant="ghost"
            type="button"
            onClick={() => {
              setEditing(null);
              setMode("list");
            }}
          >
            Voltar
          </Button>
        </div>
        <ServiceForm
          service={editing}
          onDone={() => {
            setEditing(null);
            setMode("list");
          }}
        />
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          type="button"
          onClick={() => setMode("create")}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Novo serviço
        </Button>
      </div>

      {services.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="h-6 w-6" />}
          title="Nenhum serviço cadastrado"
          description="Cadastre os procedimentos com valor e duração para usar na agenda."
          action={
            <Button type="button" onClick={() => setMode("create")}>
              Cadastrar serviço
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-3">
          {services.map((service) => (
            <li key={service.id}>
              <Card className="flex flex-col gap-3 transition hover:border-brand-200 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-50 to-gold-100 text-brand-800">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-ink-900">
                        {service.name}
                      </h3>
                      <Badge tone={service.active ? "success" : "neutral"}>
                        {service.active ? "Ativo" : "Inativo"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-ink-500">
                      {formatCurrency(service.price_cents)} ·{" "}
                      {service.duration_minutes} min
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setEditing(service);
                      setMode("edit");
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                    Editar
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    loading={pending}
                    onClick={() => {
                      startTransition(async () => {
                        const result = await toggleServiceActive(
                          service.id,
                          !service.active,
                        );
                        if (result.error) toast.error(result.error);
                        else toast.success(result.success);
                      });
                    }}
                  >
                    {service.active ? "Desativar" : "Ativar"}
                  </Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
