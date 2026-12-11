"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import {
  resendSignupConfirmation,
  type AuthActionState,
} from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: AuthActionState = {};

export function VerifyEmailForm({ defaultEmail }: { defaultEmail?: string }) {
  const [state, formAction, pending] = useActionState(
    resendSignupConfirmation,
    initialState,
  );

  useEffect(() => {
    if (state.success) toast.success(state.success);
    if (state.error) toast.error(state.error);
  }, [state]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Input
        name="email"
        type="email"
        label="E-mail da conta"
        placeholder="voce@exemplo.com"
        defaultValue={defaultEmail}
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

      <Button type="submit" size="lg" loading={pending} className="w-full">
        Reenviar e-mail
      </Button>

      <p className="text-center text-sm text-ink-500">
        Já confirmou?{" "}
        <Link
          href="/login"
          className="font-semibold text-brand-800 underline-offset-4 hover:underline"
        >
          Entrar
        </Link>
      </p>
    </form>
  );
}
