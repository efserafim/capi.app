"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { signUp, type AuthActionState } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: AuthActionState = {};

export function SignUpForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction, pending] = useActionState(signUp, initialState);

  useEffect(() => {
    if (state.redirectTo) {
      router.replace(state.redirectTo);
      router.refresh();
    }
  }, [state.redirectTo, router]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Input
        name="fullName"
        type="text"
        label="Seu nome"
        placeholder="Nome completo"
        autoComplete="name"
        required
      />
      <Input
        name="email"
        type="email"
        label="E-mail"
        placeholder="voce@exemplo.com"
        autoComplete="email"
        required
      />
      <div className="relative">
        <Input
          name="password"
          type={showPassword ? "text" : "password"}
          label="Senha"
          placeholder="Mínimo 6 caracteres"
          autoComplete="new-password"
          required
          className="pr-20"
        />
        <button
          type="button"
          onClick={() => setShowPassword((value) => !value)}
          className="absolute right-3 bottom-3 text-sm font-semibold text-brand-800"
        >
          {showPassword ? "Ocultar" : "Mostrar"}
        </button>
      </div>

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
        Criar conta
      </Button>

      <p className="text-center text-sm text-ink-500">
        Já tem conta?{" "}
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
