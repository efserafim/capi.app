"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import {
  updateReminderTemplate,
  type ReminderActionState,
} from "@/features/reminders/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const initialState: ReminderActionState = {};

export function ReminderSettingsForm({ template }: { template: string }) {
  const [state, formAction, pending] = useActionState(
    updateReminderTemplate,
    initialState,
  );

  useEffect(() => {
    if (state.success) toast.success(state.success);
    if (state.error) toast.error(state.error);
  }, [state]);

  return (
    <form action={formAction} className="space-y-4">
      <Textarea
        name="template"
        label="Modelo de mensagem WhatsApp"
        defaultValue={template}
        hint="Variáveis: {nome}, {data}, {hora}, {servico}"
        className="min-h-36"
        required
      />
      <Button type="submit" loading={pending}>
        Salvar modelo
      </Button>
    </form>
  );
}
