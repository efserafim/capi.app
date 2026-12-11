"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { signIn, type AuthActionState } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: AuthActionState = {};

type LoginFormProps = {
  redirectTo?: string;
};

export function LoginForm({ redirectTo = "/inicio" }: LoginFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction, pending] = useActionState(signIn, initialState);

  useEffect(() => {
    if (state.redirectTo) {
      router.replace(state.redirectTo);
      router.refresh();
    }
  }, [state.redirectTo, router]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="redirect" value={redirectTo} />
      <Input
        name="email"
        type="email"
        label="E-mail"
        placeholder="voce@exemplo.com"
        autoComplete="email"
        required
      />

      <div className="space-y-1.5">
        <div className="relative">
          <Input
            name="password"
            type={showPassword ? "text" : "password"}
            label="Senha"
            placeholder="••••••••"
            autoComplete="current-password"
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
        <div className="flex justify-end">
          <Link
            href="/recuperar-senha"
            className="text-sm font-semibold text-brand-800 hover:underline"
          >
            Esqueci minha senha
          </Link>
        </div>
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
        className="mt-1 w-full rounded-2xl"
      >
        Entrar
      </Button>

      <p className="text-center text-sm text-ink-500">
        Ainda não tem conta?{" "}
        <Link
          href="/cadastro"
          className="font-semibold text-brand-800 underline-offset-4 hover:underline"
        >
          Criar conta
        </Link>
      </p>
    </form>
  );
}
