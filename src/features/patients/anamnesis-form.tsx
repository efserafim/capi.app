"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import {
  ANAMNESIS_SECTIONS,
  type AnamnesisAnswers,
} from "@/features/patients/anamnesis";
import { saveAnamnesis, type ActionState } from "@/features/patients/actions";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatDateTime } from "@/lib/utils/datetime";

const initialState: ActionState = {};

type AnamnesisFormProps = {
  patientId: string;
  answers: AnamnesisAnswers;
  updatedAt?: string | null;
};

export function AnamnesisForm({
  patientId,
  answers,
  updatedAt,
}: AnamnesisFormProps) {
  const [state, formAction, pending] = useActionState(saveAnamnesis, initialState);

  useEffect(() => {
    if (state.success) {
      toast.success(state.success);
    }
    if (state.error) {
      toast.error(state.error);
    }
  }, [state]);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="patientId" value={patientId} />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-500">
          {updatedAt
            ? `Última atualização: ${formatDateTime(updatedAt)}`
            : "Ainda não preenchida — ideal preencher no tablet com a paciente."}
        </p>
        <Button type="submit" loading={pending} className="sm:min-w-40">
          Salvar anamnese
        </Button>
      </div>

      {ANAMNESIS_SECTIONS.map((section) => (
        <Card key={section.id} className="space-y-4">
          <div>
            <CardTitle>{section.title}</CardTitle>
            {section.description ? (
              <CardDescription>{section.description}</CardDescription>
            ) : null}
          </div>

          <div className="grid gap-4">
            {section.fields.map((field) => {
              const name = `answer_${field.id}`;
              const value = answers[field.id] ?? "";

              if (field.type === "select") {
                return (
                  <Select
                    key={field.id}
                    name={name}
                    label={field.label}
                    defaultValue={value}
                  >
                    {(field.options ?? []).map((option) => (
                      <option key={option.value || "empty"} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                );
              }

              return (
                <Textarea
                  key={field.id}
                  name={name}
                  label={field.label}
                  placeholder={field.placeholder}
                  defaultValue={value}
                  className="min-h-24"
                />
              );
            })}
          </div>
        </Card>
      ))}

      <div className="sticky bottom-[calc(var(--app-bottom-nav-h)+0.75rem)] z-10 rounded-2xl border border-ink-100 bg-card p-3 shadow-card backdrop-blur lg:bottom-4">
        <Button type="submit" size="lg" loading={pending} className="w-full">
          Salvar anamnese
        </Button>
      </div>
    </form>
  );
}
