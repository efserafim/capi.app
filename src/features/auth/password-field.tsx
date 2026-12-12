"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";
import {
  PASSWORD_MIN_LENGTH,
  scorePassword,
  type PasswordStrengthLevel,
} from "@/lib/utils/password-strength";

const LEVEL_LABEL: Record<Exclude<PasswordStrengthLevel, "empty">, string> = {
  weak: "Fraca",
  fair: "Razoável",
  good: "Boa",
  strong: "Forte",
};

const LEVEL_BAR: Record<Exclude<PasswordStrengthLevel, "empty">, string> = {
  weak: "bg-red-500",
  fair: "bg-amber-500",
  good: "bg-emerald-500",
  strong: "bg-brand-700",
};

const LEVEL_TEXT: Record<Exclude<PasswordStrengthLevel, "empty">, string> = {
  weak: "text-red-700",
  fair: "text-amber-700",
  good: "text-emerald-700",
  strong: "text-brand-800",
};

type PasswordFieldProps = {
  name?: string;
  label?: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  showStrength?: boolean;
};

function Rule({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li
      className={cn(
        "flex items-center gap-1.5 text-xs",
        ok ? "text-emerald-700" : "text-ink-400",
      )}
    >
      {ok ? (
        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden />
      ) : (
        <X className="h-3.5 w-3.5 shrink-0" aria-hidden />
      )}
      {label}
    </li>
  );
}

export function PasswordField({
  name = "password",
  label = "Senha",
  placeholder = "Crie uma senha forte",
  autoComplete = "new-password",
  required = true,
  showStrength = true,
}: PasswordFieldProps) {
  const [value, setValue] = useState("");
  const [visible, setVisible] = useState(false);
  const { level, score, checks } = scorePassword(value);
  const meterLevel = level === "empty" ? null : level;

  return (
    <div className="space-y-2">
      <div className="relative">
        <Input
          name={name}
          type={visible ? "text" : "password"}
          label={label}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          minLength={PASSWORD_MIN_LENGTH}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="pr-20"
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          className="absolute right-3 bottom-3 text-sm font-semibold text-brand-800"
        >
          {visible ? "Ocultar" : "Mostrar"}
        </button>
      </div>

      {showStrength ? (
        <div className="space-y-2 rounded-2xl border border-ink-100 bg-ink-50/80 px-3 py-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-ink-500">Força da senha</p>
            <p
              className={cn(
                "text-xs font-semibold",
                meterLevel ? LEVEL_TEXT[meterLevel] : "text-ink-400",
              )}
            >
              {meterLevel ? LEVEL_LABEL[meterLevel] : "—"}
            </p>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {Array.from({ length: 4 }).map((_, index) => (
              <span
                key={index}
                className={cn(
                  "h-1.5 rounded-full bg-ink-200",
                  meterLevel && score > index && LEVEL_BAR[meterLevel],
                )}
              />
            ))}
          </div>
          <ul className="grid gap-1 sm:grid-cols-2">
            <Rule
              ok={checks.minLength}
              label={`Mínimo ${PASSWORD_MIN_LENGTH} caracteres`}
            />
            <Rule ok={checks.hasUpper} label="Letra maiúscula" />
            <Rule ok={checks.hasLower} label="Letra minúscula" />
            <Rule ok={checks.hasNumber} label="Número" />
            <Rule ok={checks.hasSymbol} label="Símbolo (!@#…)" />
          </ul>
        </div>
      ) : null}
    </div>
  );
}
