"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  saveTermTemplate,
  type TermActionState,
} from "@/features/terms/actions";
import type { TermTemplate } from "@/features/terms/queries";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const initialState: TermActionState = {};

const TYPE_LABEL = {
  consent: "Consentimento",
  image_use: "Uso de imagem",
  lgpd: "LGPD",
} as const;

export function TemplateManager({ templates }: { templates: TermTemplate[] }) {
  const [editing, setEditing] = useState<TermTemplate | null>(templates[0] ?? null);
  const [state, formAction, pending] = useActionState(
    saveTermTemplate,
    initialState,
  );

  useEffect(() => {
    if (state.success) toast.success(state.success);
    if (state.error) toast.error(state.error);
  }, [state]);

  return (
    <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
      <Card className="space-y-2 p-3">
        {templates.map((template) => (
          <button
            key={template.id}
            type="button"
            onClick={() => setEditing(template)}
            className={`w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium ${
              editing?.id === template.id
                ? "bg-brand-50 text-brand-800"
                : "hover:bg-ink-50"
            }`}
          >
            {template.title}
          </button>
        ))}
      </Card>

      {editing ? (
        <Card>
          <form action={formAction} className="space-y-4">
            <input type="hidden" name="id" value={editing.id} />
            <Input
              name="title"
              label="Título"
              defaultValue={editing.title}
              key={`title-${editing.id}`}
              required
            />
            <Select
              name="type"
              label="Tipo"
              defaultValue={editing.type}
              key={`type-${editing.id}`}
            >
              {Object.entries(TYPE_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
            <Textarea
              name="body"
              label="Texto do modelo"
              defaultValue={editing.body}
              key={`body-${editing.id}`}
              className="min-h-64"
              hint="Variáveis: {nome}, {cpf}, {telefone}, {data}"
              required
            />
            <label className="flex min-h-12 items-center gap-3 text-sm font-medium">
              <input
                type="checkbox"
                name="active"
                defaultChecked={editing.active}
                className="h-5 w-5 accent-brand-600"
              />
              Modelo ativo
            </label>
            <Button type="submit" loading={pending}>
              Salvar modelo
            </Button>
          </form>
        </Card>
      ) : null}
    </div>
  );
}
