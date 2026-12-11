"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  createPatient,
  updatePatient,
  type ActionState,
} from "@/features/patients/actions";
import type { Patient } from "@/features/patients/queries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatCpfDisplay } from "@/lib/utils/cpf";
import { formatPhoneDisplay } from "@/lib/utils/phone";

const initialState: ActionState = {};

type PatientFormProps = {
  patient?: Patient;
};

export function PatientForm({ patient }: PatientFormProps) {
  const action = patient ? updatePatient : createPatient;
  const [state, formAction, pending] = useActionState(action, initialState);
  const [phone, setPhone] = useState(
    patient?.phone ? formatPhoneDisplay(patient.phone) : "",
  );
  const [cpf, setCpf] = useState(
    patient?.cpf ? formatCpfDisplay(patient.cpf) : "",
  );

  return (
    <form action={formAction} className="space-y-4">
      {patient ? (
        <input type="hidden" name="patientId" value={patient.id} />
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Input
            name="name"
            label="Nome completo"
            placeholder="Nome da paciente"
            defaultValue={patient?.name ?? ""}
            required
            autoComplete="name"
          />
        </div>

        <Input
          name="phone"
          label="Telefone / WhatsApp"
          placeholder="(11) 98765-4321"
          value={phone}
          onChange={(event) => setPhone(formatPhoneDisplay(event.target.value))}
          required
          inputMode="tel"
          autoComplete="tel"
        />

        <Input
          name="birth_date"
          type="date"
          label="Data de nascimento"
          defaultValue={patient?.birth_date ?? ""}
        />

        <Input
          name="cpf"
          label="CPF (opcional)"
          placeholder="000.000.000-00"
          value={cpf}
          onChange={(event) => setCpf(formatCpfDisplay(event.target.value))}
          inputMode="numeric"
        />

        <Input
          name="email"
          type="email"
          label="E-mail (opcional)"
          placeholder="email@exemplo.com"
          defaultValue={patient?.email ?? ""}
          autoComplete="email"
        />

        <div className="sm:col-span-2">
          <Input
            name="address"
            label="Endereço (opcional)"
            placeholder="Rua, número, bairro, cidade"
            defaultValue={patient?.address ?? ""}
            autoComplete="street-address"
          />
        </div>

        <Select
          name="status"
          label="Status"
          defaultValue={patient?.status ?? "active"}
        >
          <option value="active">Ativo</option>
          <option value="inactive">Inativo</option>
        </Select>

        <div className="sm:col-span-2">
          <Textarea
            name="notes"
            label="Observações"
            placeholder="Alergias conhecidas, preferências, avisos..."
            defaultValue={patient?.notes ?? ""}
          />
        </div>
      </div>

      {state.error ? (
        <p className="rounded-xl bg-red-500/15 px-3 py-2 text-sm text-red-800">
          {state.error}
        </p>
      ) : null}

      {state.success ? (
        <p className="rounded-xl bg-emerald-500/15 px-3 py-2 text-sm text-emerald-800">
          {state.success}
        </p>
      ) : null}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href={patient ? `/pacientes/${patient.id}` : "/pacientes"}
          className="inline-flex h-12 items-center justify-center rounded-xl border border-ink-200 bg-card px-4 font-semibold text-ink-800 shadow-sm transition hover:bg-ink-50"
        >
          Cancelar
        </Link>
        <Button type="submit" size="lg" loading={pending} className="sm:min-w-44">
          {patient ? "Salvar alterações" : "Cadastrar paciente"}
        </Button>
      </div>
    </form>
  );
}
