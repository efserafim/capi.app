"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  requestPasswordReset,
  type AuthActionState,
} from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: AuthActionState = {};

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(
    requestPasswordReset,
    initialState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Input
        name="email"
        type="email"
        label="E-mail"
        placeholder="voce@exemplo.com"
        autoComplete="email"
        required
      />

      {state.error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800">
          {state.error}
        </p>
      ) : null}

      {state.success ? (
        <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800">
          {state.success}
        </p>
      ) : null}

      <Button
        type="submit"
        size="lg"
        loading={pending}
        className="mt-1 w-full rounded-2xl"
      >
        Enviar link
      </Button>

      <p className="text-center text-sm text-ink-500">
        Lembrou da senha?{" "}
        <Link
          href="/login"
          className="font-semibold text-brand-800 underline-offset-4 hover:underline"
        >
          Voltar para entrar
        </Link>
      </p>
    </form>
  );
}
