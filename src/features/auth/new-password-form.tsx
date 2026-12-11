"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  updatePassword,
  type AuthActionState,
} from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: AuthActionState = {};

export function NewPasswordForm() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    updatePassword,
    initialState,
  );

  useEffect(() => {
    if (state.success) {
      toast.success(state.success);
      if (state.redirectTo) {
        router.push(state.redirectTo);
        router.refresh();
      }
    }
  }, [state, router]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Input
        name="password"
        type="password"
        label="Nova senha"
        autoComplete="new-password"
        minLength={6}
        required
      />
      <Input
        name="confirmPassword"
        type="password"
        label="Confirmar nova senha"
        autoComplete="new-password"
        minLength={6}
        required
      />

      {state.error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800">
          {state.error}
        </p>
      ) : null}

      <Button
        type="submit"
        size="lg"
        loading={pending}
        className="mt-1 w-full rounded-2xl sm:w-auto"
      >
        Salvar nova senha
      </Button>
    </form>
  );
}
