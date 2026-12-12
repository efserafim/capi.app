"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import {
  createPlatformAccount,
  type AdminActionState,
} from "@/features/admin/actions";
import { PasswordField } from "@/features/auth/password-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: AdminActionState = {};

export function CreateAccountForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(
    createPlatformAccount,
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
      <Input name="fullName" label="Nome" placeholder="Nome da profissional" required />
      <Input
        name="email"
        type="email"
        label="E-mail"
        placeholder="cliente@email.com"
        required
      />
      <PasswordField
        name="password"
        label="Senha inicial"
        placeholder="Senha forte para a cliente"
      />
      <label className="flex min-h-11 items-center gap-3 text-sm text-ink-700">
        <input
          type="checkbox"
          name="liberate"
          defaultChecked
          className="h-4 w-4 rounded border-ink-300"
        />
        Liberar uso imediatamente
      </label>
      <p className="text-xs leading-relaxed text-ink-500">
        A cliente recebe e-mail de boas-vindas com link para verificar a conta.
      </p>
      <Button type="submit" loading={pending}>
        Criar conta
      </Button>
    </form>
  );
}
