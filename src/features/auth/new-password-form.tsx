"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  updatePassword,
  type AuthActionState,
} from "@/features/auth/actions";
import { PasswordField } from "@/features/auth/password-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: AuthActionState = {};

export function NewPasswordForm() {
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);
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
      <PasswordField name="password" label="Nova senha" />
      <div className="relative">
        <Input
          name="confirmPassword"
          type={showConfirm ? "text" : "password"}
          label="Confirmar nova senha"
          autoComplete="new-password"
          required
          className="pr-20"
        />
        <button
          type="button"
          onClick={() => setShowConfirm((value) => !value)}
          className="absolute right-3 bottom-3 text-sm font-semibold text-brand-800"
        >
          {showConfirm ? "Ocultar" : "Mostrar"}
        </button>
      </div>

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
