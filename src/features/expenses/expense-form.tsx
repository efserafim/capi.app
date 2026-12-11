"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import {
  createExpense,
  type ExpenseActionState,
} from "@/features/expenses/actions";
import {
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_LABEL,
} from "@/features/expenses/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";

const initialState: ExpenseActionState = {};

export function ExpenseForm({ defaultDate }: { defaultDate: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(
    createExpense,
    initialState,
  );

  useEffect(() => {
    if (state.success) {
      toast.success(state.success);
      formRef.current?.reset();
    }
    if (state.error) toast.error(state.error);
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-3">
      <Input
        name="description"
        label="Descrição"
        placeholder="Ex.: Produtos para peeling"
        required
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          name="amount"
          label="Valor"
          placeholder="0,00"
          inputMode="decimal"
          required
        />
        <Input
          name="spent_on"
          type="date"
          label="Data"
          defaultValue={defaultDate || format(new Date(), "yyyy-MM-dd")}
          required
        />
      </div>
      <Select name="category" label="Categoria" defaultValue="outro" required>
        {EXPENSE_CATEGORIES.map((category) => (
          <option key={category} value={category}>
            {EXPENSE_CATEGORY_LABEL[category]}
          </option>
        ))}
      </Select>
      <Textarea
        name="notes"
        label="Observação (opcional)"
        className="min-h-20"
      />
      <Button type="submit" loading={pending} className="w-full sm:w-auto">
        Adicionar despesa
      </Button>
    </form>
  );
}
