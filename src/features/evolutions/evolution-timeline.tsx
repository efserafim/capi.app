"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteEvolution } from "@/features/evolutions/actions";
import { EvolutionForm } from "@/features/evolutions/evolution-form";
import type { EvolutionWithPhotos } from "@/features/evolutions/queries";
import type { Service } from "@/features/services/queries";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateTime } from "@/lib/utils/datetime";

export function EvolutionTimeline({
  patientId,
  evolutions,
  services,
  appointmentId,
}: {
  patientId: string;
  evolutions: EvolutionWithPhotos[];
  services: Service[];
  appointmentId?: string;
}) {
  const [creating, setCreating] = useState(Boolean(appointmentId));
  const [pending, startTransition] = useTransition();

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button type="button" onClick={() => setCreating((value) => !value)}>
          <Plus className="h-4 w-4" />
          {creating ? "Fechar" : "Nova evolução"}
        </Button>
      </div>

      {creating ? (
        <Card>
          <CardTitle className="mb-4">Registrar atendimento</CardTitle>
          <EvolutionForm
            patientId={patientId}
            services={services}
            appointmentId={appointmentId}
            onDone={() => setCreating(false)}
          />
        </Card>
      ) : null}

      {evolutions.length === 0 && !creating ? (
        <EmptyState
          title="Nenhum registro de evolução"
          description="Registre procedimentos e fotos antes/depois na linha do tempo."
          action={
            <Button type="button" onClick={() => setCreating(true)}>
              Nova evolução
            </Button>
          }
        />
      ) : (
        <ol className="space-y-4">
          {evolutions.map((item) => (
            <li key={item.id}>
              <Card className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-brand-800">
                      {formatDateTime(item.performed_at)}
                    </p>
                    <h3 className="font-semibold text-ink-900">
                      {item.services?.name ?? "Atendimento"}
                    </h3>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    loading={pending}
                    aria-label="Excluir"
                    onClick={() => {
                      if (!window.confirm("Excluir este registro?")) return;
                      startTransition(async () => {
                        const result = await deleteEvolution(
                          item.id,
                          patientId,
                        );
                        if (result.error) toast.error(result.error);
                        else toast.success(result.success);
                      });
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>

                <p className="whitespace-pre-wrap text-sm text-ink-700">
                  {item.procedure_description}
                </p>
                {item.products_used ? (
                  <p className="text-sm text-ink-500">
                    <span className="font-medium text-ink-700">Produtos: </span>
                    {item.products_used}
                  </p>
                ) : null}
                {item.next_steps ? (
                  <p className="text-sm text-ink-500">
                    <span className="font-medium text-ink-700">
                      Próxima conduta:{" "}
                    </span>
                    {item.next_steps}
                  </p>
                ) : null}

                {(item.photoUrls.before || item.photoUrls.after) && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <figure className="space-y-1">
                      <figcaption className="text-xs font-semibold uppercase text-ink-400">
                        Antes
                      </figcaption>
                      {item.photoUrls.before ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.photoUrls.before}
                          alt="Antes"
                          className="h-48 w-full rounded-xl object-cover"
                        />
                      ) : (
                        <div className="flex h-48 items-center justify-center rounded-xl bg-ink-50 text-sm text-ink-400">
                          Sem foto
                        </div>
                      )}
                    </figure>
                    <figure className="space-y-1">
                      <figcaption className="text-xs font-semibold uppercase text-ink-400">
                        Depois
                      </figcaption>
                      {item.photoUrls.after ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.photoUrls.after}
                          alt="Depois"
                          className="h-48 w-full rounded-xl object-cover"
                        />
                      ) : (
                        <div className="flex h-48 items-center justify-center rounded-xl bg-ink-50 text-sm text-ink-400">
                          Sem foto
                        </div>
                      )}
                    </figure>
                  </div>
                )}
              </Card>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
