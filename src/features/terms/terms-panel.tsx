"use client";

import { useActionState, useEffect, useState } from "react";
import { FileDown } from "lucide-react";
import { toast } from "sonner";
import {
  signPatientTerm,
  type TermActionState,
} from "@/features/terms/actions";
import { downloadTermPdf } from "@/features/terms/term-pdf";
import { SignaturePad } from "@/features/terms/signature-pad";
import type { PatientTerm, TermTemplate } from "@/features/terms/queries";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateTime } from "@/lib/utils/datetime";

const initialState: TermActionState = {};

type TermWithUrl = PatientTerm & { signatureUrl: string | null };

export function TermsPanel({
  patientId,
  patientName,
  templates,
  terms,
  clinicName,
  clinicPhone,
  logoUrl,
}: {
  patientId: string;
  patientName: string;
  templates: TermTemplate[];
  terms: TermWithUrl[];
  clinicName?: string | null;
  clinicPhone?: string | null;
  logoUrl?: string | null;
}) {
  const [state, formAction, pending] = useActionState(
    signPatientTerm,
    initialState,
  );
  const [selected, setSelected] = useState(templates[0]?.id ?? "");

  useEffect(() => {
    if (state.success) toast.success(state.success);
    if (state.error) toast.error(state.error);
  }, [state]);

  const activeTemplates = templates.filter((template) => template.active);

  return (
    <div className="space-y-4">
      <Card className="space-y-4">
        <div>
          <CardTitle>Gerar e assinar termo</CardTitle>
          <CardDescription>
            O texto é preenchido com os dados da paciente. Assine na tela.
          </CardDescription>
        </div>

        {activeTemplates.length === 0 ? (
          <EmptyState
            title="Nenhum modelo ativo"
            description="Ative ou edite os modelos em Configurações → Termos."
          />
        ) : (
          <form action={formAction} className="space-y-4">
            <input type="hidden" name="patient_id" value={patientId} />
            <Select
              name="template_id"
              label="Modelo"
              value={selected}
              onChange={(event) => setSelected(event.target.value)}
            >
              {activeTemplates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.title}
                </option>
              ))}
            </Select>

            <div className="rounded-xl bg-ink-50 p-4 text-sm whitespace-pre-wrap text-ink-700">
              {(
                activeTemplates.find((template) => template.id === selected)
                  ?.body ?? ""
              )
                .replaceAll("{nome}", patientName)
                .replaceAll("{cpf}", "…")
                .replaceAll("{telefone}", "…")
                .replaceAll("{data}", "…")}
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-ink-700">
                Assinatura da paciente
              </p>
              <SignaturePad />
            </div>

            <Button type="submit" size="lg" loading={pending} className="w-full">
              Registrar aceite
            </Button>
          </form>
        )}
      </Card>

      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-ink-900">Termos registrados</h3>
        {terms.length === 0 ? (
          <EmptyState title="Nenhum termo assinado" />
        ) : (
          terms.map((term) => (
            <Card key={term.id} className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="font-semibold text-ink-900">{term.title}</h4>
                  <p className="text-xs text-ink-500">
                    {term.signed_at
                      ? `Assinado em ${formatDateTime(term.signed_at)}`
                      : "Sem assinatura"}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    void downloadTermPdf({
                      title: term.title,
                      content: term.filled_content,
                      signedAt: term.signed_at,
                      signatureUrl: term.signatureUrl,
                      patientName,
                      clinicName,
                      clinicPhone,
                      logoUrl,
                    })
                  }
                >
                  <FileDown className="h-4 w-4" />
                  PDF
                </Button>
              </div>
              <p className="max-h-40 overflow-auto whitespace-pre-wrap text-sm text-ink-600">
                {term.filled_content}
              </p>
              {term.signatureUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={term.signatureUrl}
                  alt="Assinatura"
                  className="h-24 w-auto rounded-lg border border-ink-100 bg-card"
                />
              ) : null}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
