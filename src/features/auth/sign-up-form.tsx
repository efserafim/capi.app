"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { signUp, type AuthActionState } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPhoneDisplay } from "@/lib/utils/phone";

const initialState: AuthActionState = {};

export function SignUpForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [phone, setPhone] = useState("");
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
        name="clinicName"
        type="text"
        label="Nome do estúdio"
        placeholder="Ex.: Studio Ana Beleza"
        autoComplete="organization"
        required
      />
      <Input
        name="phone"
        type="tel"
        label="WhatsApp"
        placeholder="(11) 98765-4321"
        autoComplete="tel"
        inputMode="tel"
        value={phone}
        onChange={(event) => setPhone(formatPhoneDisplay(event.target.value))}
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
      <div className="relative">
        <Input
          name="confirmPassword"
          type={showConfirm ? "text" : "password"}
          label="Confirmar senha"
          placeholder="Repita a senha"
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

      <label className="flex min-h-11 items-start gap-3 text-sm leading-relaxed text-ink-600">
        <input
          type="checkbox"
          name="acceptTerms"
          required
          className="mt-1 h-4 w-4 shrink-0 rounded border-ink-300"
        />
        <span>
          Li e aceito o uso da Capi para gestão do meu estúdio, com dados
          protegidos conforme a LGPD.
        </span>
      </label>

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
