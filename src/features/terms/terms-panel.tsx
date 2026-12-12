"use client";

import {
  useActionState,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FileDown,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  deletePatientTerm,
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
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateTime, getZonedParts } from "@/lib/utils/datetime";

const initialState: TermActionState = {};
const PAGE_SIZE = 5;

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

function previewBody(
  body: string,
  patientName: string,
  professionalName: string,
  professionalTitle: string,
  professionalRegistry: string,
) {
  return body
    .replaceAll("{nome}", patientName)
    .replaceAll("{cpf}", "…")
    .replaceAll("{telefone}", "…")
    .replaceAll("{data}", "…")
    .replaceAll("{profissional}", professionalName || "…")
    .replaceAll("{titulo_profissional}", professionalTitle || "…")
    .replaceAll("{registro}", professionalRegistry || "…");
}

function toSaoPauloYmd(value: string | null): string | null {
  if (!value) return null;
  const parts = getZonedParts(value);
  const month = String(parts.month).padStart(2, "0");
  const day = String(parts.day).padStart(2, "0");
  return `${parts.year}-${month}-${day}`;
}

export function TermsPanel({
  patientId,
  patientName,
  patientCpf,
  patientBirthDate,
  templates,
  terms,
  clinicName,
  clinicPhone,
  logoUrl,
  professionalName,
  professionalTitle,
  professionalRegistry,
}: {
  patientId: string;
  patientName: string;
  patientCpf?: string | null;
  patientBirthDate?: string | null;
  templates: TermTemplateWithUrl[];
  terms: TermWithUrl[];
  clinicName?: string | null;
  clinicPhone?: string | null;
  logoUrl?: string | null;
  professionalName?: string | null;
  professionalTitle?: string | null;
  professionalRegistry?: string | null;
}) {
  const [state, formAction, pending] = useActionState(
    signPatientTerm,
    initialState,
  );
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deletePending, startDelete] = useTransition();
  const [query, setQuery] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);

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

  useEffect(() => {
    setPage(1);
  }, [query, dateFrom, dateTo, terms.length]);

  const selectedTemplate = activeTemplates.find(
    (template) => template.id === selected,
  );

  const filteredTerms = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return terms.filter((term) => {
      if (needle && !term.title.toLowerCase().includes(needle)) {
        return false;
      }
      const signedYmd = toSaoPauloYmd(term.signed_at);
      if (dateFrom) {
        if (!signedYmd || signedYmd < dateFrom) return false;
      }
      if (dateTo) {
        if (!signedYmd || signedYmd > dateTo) return false;
      }
      return true;
    });
  }, [terms, query, dateFrom, dateTo]);

  const totalPages = Math.max(1, Math.ceil(filteredTerms.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredTerms.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const pdfExtras = {
    patientCpf,
    patientBirthDate,
    clinicName,
    clinicPhone,
    logoUrl,
    professionalName,
    professionalTitle,
    professionalRegistry,
  };

  const hasFilters = Boolean(query.trim() || dateFrom || dateTo);

  return (
    <div className="space-y-4">
      <Card className="space-y-4">
        <div>
          <CardTitle>Gerar e assinar termo</CardTitle>
          <CardDescription>
            TCLE com seções clínicas. A assinatura da paciente é obrigatória; a
            da profissional é opcional.
          </CardDescription>
        </div>

        {activeTemplates.length === 0 ? (
          <EmptyState
            title="Nenhum modelo ativo"
            description="Em Configurações → Termos, importe os modelos prontos ou crie um TCLE."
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

            <div className="max-h-80 overflow-auto rounded-xl border border-ink-100 bg-ink-50 p-4 text-sm whitespace-pre-wrap text-ink-700">
              {previewBody(
                selectedTemplate?.body ?? "",
                patientName,
                professionalName ?? "",
                professionalTitle ?? "",
                professionalRegistry ?? "",
              )}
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
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="text-lg font-semibold text-ink-900">
              Termos registrados
            </h3>
            <p className="text-sm text-ink-500">
              {filteredTerms.length} de {terms.length} termo
              {terms.length === 1 ? "" : "s"}
            </p>
          </div>
          {hasFilters ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setQuery("");
                setDateFrom("");
                setDateTo("");
              }}
            >
              Limpar filtros
            </Button>
          ) : null}
        </div>

        {terms.length === 0 ? (
          <EmptyState title="Nenhum termo assinado" />
        ) : (
          <>
            <Card className="space-y-3 p-4">
              <Input
                label="Buscar pelo nome do termo"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Ex.: PEIM, peeling…"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  type="date"
                  label="De"
                  value={dateFrom}
                  onChange={(event) => setDateFrom(event.target.value)}
                />
                <Input
                  type="date"
                  label="Até"
                  value={dateTo}
                  onChange={(event) => setDateTo(event.target.value)}
                />
              </div>
            </Card>

            {pageItems.length === 0 ? (
              <EmptyState
                title="Nenhum termo nesse filtro"
                description="Ajuste a busca ou o período de datas."
              />
            ) : (
              <ul className="space-y-3">
                {pageItems.map((term) => {
                  const expanded = expandedId === term.id;
                  return (
                    <li key={term.id}>
                      <Card className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h4 className="truncate font-semibold text-ink-900">
                              {term.title}
                            </h4>
                            <p className="text-xs text-ink-500">
                              {term.signed_at
                                ? `Assinado em ${formatDateTime(term.signed_at)}`
                                : "Sem assinatura"}
                            </p>
                          </div>
                          <div className="flex shrink-0 gap-2">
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
                                  professionalSignatureUrl:
                                    term.professionalSignatureUrl,
                                  patientName,
                                  ...pdfExtras,
                                });
                              }}
                            >
                              <FileDown className="h-4 w-4" />
                              PDF
                            </Button>
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              loading={deletePending && deletingId === term.id}
                              aria-label="Excluir termo"
                              onClick={() => {
                                if (
                                  !window.confirm(
                                    "Excluir este termo registrado? Esta ação não pode ser desfeita.",
                                  )
                                ) {
                                  return;
                                }
                                setDeletingId(term.id);
                                startDelete(async () => {
                                  const result = await deletePatientTerm(
                                    term.id,
                                    patientId,
                                  );
                                  setDeletingId(null);
                                  if (result.error) toast.error(result.error);
                                  if (result.success) {
                                    toast.success(result.success);
                                  }
                                });
                              }}
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </div>
                        </div>

                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          className="w-full justify-between"
                          onClick={() =>
                            setExpandedId(expanded ? null : term.id)
                          }
                        >
                          {expanded ? "Ocultar detalhes" : "Ver detalhes"}
                          {expanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </Button>

                        {expanded ? (
                          <div className="space-y-3 border-t border-ink-100 pt-3">
                            <p className="max-h-56 overflow-auto whitespace-pre-wrap text-sm text-ink-600">
                              {term.filled_content}
                            </p>
                            <div className="flex flex-wrap gap-4">
                              {term.signatureUrl ? (
                                <div className="space-y-1">
                                  <p className="text-xs font-medium text-ink-500">
                                    Paciente
                                  </p>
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
                          </div>
                        ) : null}
                      </Card>
                    </li>
                  );
                })}
              </ul>
            )}

            {filteredTerms.length > PAGE_SIZE ? (
              <div className="flex items-center justify-between gap-3 pt-1">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Anterior
                </Button>
                <p className="text-sm font-medium text-ink-600">
                  Página {safePage} de {totalPages}
                </p>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() =>
                    setPage((current) => Math.min(totalPages, current + 1))
                  }
                >
                  Próxima
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
