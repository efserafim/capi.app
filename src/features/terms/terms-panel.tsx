"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { FileDown } from "lucide-react";
import { toast } from "sonner";
import {
  signPatientTerm,
  type TermActionState,
} from "@/features/terms/actions";
import { downloadTermPdf } from "@/features/terms/term-pdf";
import { SignaturePad } from "@/features/terms/signature-pad";
import type {
  PatientTerm,
  TermTemplateWithUrl,
} from "@/features/terms/queries";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateTime } from "@/lib/utils/datetime";

const initialState: TermActionState = {};

type TermWithUrl = PatientTerm & {
  signatureUrl: string | null;
  professionalSignatureUrl: string | null;
  signedPdfUrl: string | null;
};

function downloadFromUrl(url: string, filename: string) {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.target = "_blank";
  anchor.rel = "noreferrer";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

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
  templates: TermTemplateWithUrl[];
  terms: TermWithUrl[];
  clinicName?: string | null;
  clinicPhone?: string | null;
  logoUrl?: string | null;
}) {
  const [state, formAction, pending] = useActionState(
    signPatientTerm,
    initialState,
  );
  const activeTemplates = useMemo(
    () =>
      templates.filter(
        (template) =>
          template.active &&
          template.source !== "pdf" &&
          Boolean(template.body),
      ),
    [templates],
  );
  const [selected, setSelected] = useState(activeTemplates[0]?.id ?? "");

  useEffect(() => {
    if (state.success) toast.success(state.success);
    if (state.error) toast.error(state.error);
  }, [state]);

  useEffect(() => {
    if (
      activeTemplates.length > 0 &&
      !activeTemplates.some((template) => template.id === selected)
    ) {
      setSelected(activeTemplates[0]?.id ?? "");
    }
  }, [activeTemplates, selected]);

  const selectedTemplate = activeTemplates.find(
    (template) => template.id === selected,
  );

  return (
    <div className="space-y-4">
      <Card className="space-y-4">
        <div>
          <CardTitle>Gerar e assinar termo</CardTitle>
          <CardDescription>
            Escolha o modelo, confira o texto e colete as assinaturas. A da
            profissional é opcional.
          </CardDescription>
        </div>

        {activeTemplates.length === 0 ? (
          <EmptyState
            title="Nenhum modelo ativo"
            description="Crie ou ative modelos em Configurações → Termos."
          />
        ) : (
          <form action={formAction} className="space-y-4">
            <input type="hidden" name="patient_id" value={patientId} />
            <Select
              name="template_id"
              label="Termo"
              value={selected}
              onChange={(event) => setSelected(event.target.value)}
            >
              {(
                [
                  ["consent", "Procedimento"],
                  ["image_use", "Uso de imagem"],
                  ["lgpd", "LGPD"],
                ] as const
              ).map(([type, label]) => {
                const options = activeTemplates.filter(
                  (template) => template.type === type,
                );
                if (options.length === 0) return null;
                return (
                  <optgroup key={type} label={label}>
                    {options.map((template) => (
                      <option key={template.id} value={template.id}>
                        {template.title}
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </Select>

            <div className="rounded-xl bg-ink-50 p-4 text-sm whitespace-pre-wrap text-ink-700">
              {(selectedTemplate?.body ?? "")
                .replaceAll("{nome}", patientName)
                .replaceAll("{cpf}", "…")
                .replaceAll("{telefone}", "…")
                .replaceAll("{data}", "…")}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-sm font-medium text-ink-700">
                  Assinatura da paciente *
                </p>
                <SignaturePad name="signature_data" />
              </div>
              <div>
                <p className="mb-2 text-sm font-medium text-ink-700">
                  Assinatura da profissional
                  <span className="ml-1 font-normal text-ink-400">
                    (opcional)
                  </span>
                </p>
                <SignaturePad name="professional_signature_data" />
              </div>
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
                  onClick={() => {
                    if (term.signedPdfUrl) {
                      downloadFromUrl(
                        term.signedPdfUrl,
                        `capi-${term.title.toLowerCase().replace(/\s+/g, "-")}.pdf`,
                      );
                      return;
                    }
                    void downloadTermPdf({
                      title: term.title,
                      content: term.filled_content,
                      signedAt: term.signed_at,
                      signatureUrl: term.signatureUrl,
                      professionalSignatureUrl: term.professionalSignatureUrl,
                      patientName,
                      clinicName,
                      clinicPhone,
                      logoUrl,
                    });
                  }}
                >
                  <FileDown className="h-4 w-4" />
                  PDF
                </Button>
              </div>
              <p className="max-h-40 overflow-auto whitespace-pre-wrap text-sm text-ink-600">
                {term.filled_content}
              </p>
              <div className="flex flex-wrap gap-4">
                {term.signatureUrl ? (
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-ink-500">Paciente</p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={term.signatureUrl}
                      alt="Assinatura da paciente"
                      className="h-20 w-auto rounded-lg border border-ink-100 bg-card"
                    />
                  </div>
                ) : null}
                {term.professionalSignatureUrl ? (
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-ink-500">
                      Profissional
                    </p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={term.professionalSignatureUrl}
                      alt="Assinatura da profissional"
                      className="h-20 w-auto rounded-lg border border-ink-100 bg-card"
                    />
                  </div>
                ) : null}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
