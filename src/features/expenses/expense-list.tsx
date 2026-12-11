"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import {
  deleteExpense,
  type ExpenseActionState,
} from "@/features/expenses/actions";
import { EXPENSE_CATEGORY_LABEL } from "@/features/expenses/schemas";
import type { ExpenseCategory } from "@/lib/supabase/types";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils/currency";
import { formatDate } from "@/lib/utils/datetime";

const initialState: ExpenseActionState = {};

export type ExpenseRow = {
  id: string;
  description: string;
  amount_cents: number;
  category: ExpenseCategory;
  spent_on: string;
  notes: string | null;
};

function DeleteButton({ id }: { id: string }) {
  const [state, formAction, pending] = useActionState(
    deleteExpense,
    initialState,
  );

  useEffect(() => {
    if (state.success) toast.success(state.success);
    if (state.error) toast.error(state.error);
  }, [state]);

  return (
    <form action={formAction}>
      <input type="hidden" name="id" value={id} />
      <Button
        type="submit"
        variant="ghost"
        size="sm"
        loading={pending}
        className="text-red-700"
      >
        Excluir
      </Button>
    </form>
  );
}

export function ExpenseList({ expenses }: { expenses: ExpenseRow[] }) {
  if (expenses.length === 0) {
    return (
      <p className="text-sm text-ink-500">
        Nenhuma despesa no período. Registre aluguel, produtos ou marketing
        para ver o lucro.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {expenses.map((expense) => (
        <li
          key={expense.id}
          className="flex items-start justify-between gap-3 rounded-2xl bg-ink-50 px-3.5 py-3"
        >
          <div className="min-w-0">
            <p className="font-semibold text-ink-900">{expense.description}</p>
            <p className="text-xs text-ink-500">
              {formatDate(`${expense.spent_on}T12:00:00`)} ·{" "}
              {EXPENSE_CATEGORY_LABEL[expense.category]}
            </p>
            {expense.notes ? (
              <p className="mt-1 text-xs text-ink-500">{expense.notes}</p>
            ) : null}
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <p className="font-semibold text-red-800">
              − {formatCurrency(expense.amount_cents)}
            </p>
            <DeleteButton id={expense.id} />
          </div>
        </li>
      ))}
    </ul>
  );
}
