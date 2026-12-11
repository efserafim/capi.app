"use client";

import { useActionState, useEffect, useState } from "react";
import { FilePlus2, FileText } from "lucide-react";
import { toast } from "sonner";
import {
  saveProcedurePdfTemplate,
  saveTermTemplate,
  type TermActionState,
} from "@/features/terms/actions";
import type { TermTemplateWithUrl } from "@/features/terms/queries";
import {
  SignaturePlacementPicker,
  type PlacementValue,
} from "@/features/terms/signature-placement-picker";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const initialState: TermActionState = {};

function placementFromTemplate(
  template: TermTemplateWithUrl | null,
): PlacementValue | null {
  if (
    !template ||
    template.signature_page == null ||
    template.signature_x == null ||
    template.signature_y == null ||
    template.signature_w == null
  ) {
    return null;
  }
  return {
    page: template.signature_page,
    x: template.signature_x,
    y: template.signature_y,
    w: template.signature_w,
  };
}

const TYPE_LABEL = {
  consent: "Procedimento",
  image_use: "Uso de imagem",
  lgpd: "LGPD",
} as const;

type Mode = "text" | "pdf-new" | "pdf-edit";

export function TemplateManager({
  templates,
}: {
  templates: TermTemplateWithUrl[];
}) {
  const textTemplates = templates.filter((template) => template.source !== "pdf");
  const pdfTemplates = templates.filter((template) => template.source === "pdf");

  const [mode, setMode] = useState<Mode>(
    pdfTemplates[0] ? "pdf-edit" : textTemplates[0] ? "text" : "pdf-new",
  );
  const [editingText, setEditingText] = useState<TermTemplateWithUrl | null>(
    textTemplates[0] ?? null,
  );
  const [editingPdf, setEditingPdf] = useState<TermTemplateWithUrl | null>(
    pdfTemplates[0] ?? null,
  );
  const [placement, setPlacement] = useState<PlacementValue | null>(
    placementFromTemplate(pdfTemplates[0] ?? null),
  );

  const [textState, textAction, textPending] = useActionState(
    saveTermTemplate,
    initialState,
  );
  const [pdfState, pdfAction, pdfPending] = useActionState(
    saveProcedurePdfTemplate,
    initialState,
  );

  useEffect(() => {
    if (textState.success) toast.success(textState.success);
    if (textState.error) toast.error(textState.error);
  }, [textState]);

  useEffect(() => {
    if (pdfState.success) toast.success(pdfState.success);
    if (pdfState.error) toast.error(pdfState.error);
  }, [pdfState]);

  return (
    <div className="space-y-6">
      <Card className="space-y-3">
        <div>
          <CardTitle>Termos de procedimento (PDF)</CardTitle>
          <CardDescription>
            Importe o PDF do seu termo, dê um nome e colete a assinatura digital
            com a paciente.
          </CardDescription>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={mode === "pdf-new" ? "primary" : "secondary"}
            size="sm"
            onClick={() => {
              setMode("pdf-new");
              setEditingPdf(null);
              setPlacement(null);
            }}
          >
            <FilePlus2 className="h-4 w-4" />
            Novo termo de procedimento
          </Button>
        </div>

        {pdfTemplates.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {pdfTemplates.map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => {
                  setMode("pdf-edit");
                  setEditingPdf(template);
                  setPlacement(placementFromTemplate(template));
                }}
                className={`rounded-full px-3 py-2 text-sm font-medium ${
                  mode === "pdf-edit" && editingPdf?.id === template.id
                    ? "bg-brand-100 text-brand-800"
                    : "bg-ink-50 text-ink-600 hover:bg-ink-100"
                }`}
              >
                {template.title}
                {!template.active ? " (inativo)" : ""}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-ink-500">
            Ainda não há PDF de procedimento. Crie o primeiro acima.
          </p>
        )}

        {(mode === "pdf-new" || (mode === "pdf-edit" && editingPdf)) && (
          <form action={pdfAction} className="space-y-4 border-t border-ink-100 pt-4">
            {mode === "pdf-edit" && editingPdf ? (
              <input type="hidden" name="id" value={editingPdf.id} />
            ) : null}
            {placement ? (
              <>
                <input type="hidden" name="signature_page" value={placement.page} />
                <input type="hidden" name="signature_x" value={placement.x} />
                <input type="hidden" name="signature_y" value={placement.y} />
                <input type="hidden" name="signature_w" value={placement.w} />
              </>
            ) : null}
            <Input
              name="title"
              label="Nome do termo"
              placeholder="Ex.: Consentimento — limpeza de pele"
              defaultValue={mode === "pdf-edit" ? editingPdf?.title : ""}
              key={`pdf-title-${editingPdf?.id ?? "new"}`}
              required
            />
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-ink-700">
                Arquivo PDF
                {mode === "pdf-new" ? " *" : " (opcional para trocar)"}
              </label>
              <input
                name="pdf"
                type="file"
                accept="application/pdf,.pdf"
                required={mode === "pdf-new"}
                className="block w-full rounded-2xl border border-ink-200 bg-card px-3 py-3 text-sm file:mr-3 file:rounded-xl file:border-0 file:bg-brand-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-ink-800"
              />
              {mode === "pdf-edit" && editingPdf?.pdfUrl ? (
                <a
                  href={editingPdf.pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex text-sm font-semibold text-brand-800"
                >
                  Ver PDF atual
                </a>
              ) : null}
            </div>

            {mode === "pdf-edit" && editingPdf?.pdfUrl ? (
              <SignaturePlacementPicker
                key={`place-${editingPdf.id}`}
                pdfUrl={editingPdf.pdfUrl}
                value={placement}
                onChange={setPlacement}
              />
            ) : (
              <p className="text-sm text-ink-500">
                Depois de criar o termo, abra-o na lista e clique no campo de
                assinatura dentro do PDF.
              </p>
            )}

            <label className="flex min-h-12 items-center gap-3 text-sm font-medium">
              <input
                type="checkbox"
                name="active"
                defaultChecked={
                  mode === "pdf-edit" ? (editingPdf?.active ?? true) : true
                }
                className="h-5 w-5 accent-brand-600"
              />
              Modelo ativo (aparece na ficha da paciente)
            </label>
            <Button type="submit" loading={pdfPending}>
              {mode === "pdf-new" ? "Criar termo PDF" : "Salvar termo PDF"}
            </Button>
          </form>
        )}
      </Card>

      <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
        <Card className="space-y-2 p-3">
          <p className="px-2 text-[11px] font-semibold tracking-[0.14em] text-ink-400 uppercase">
            Uso de imagem e LGPD
          </p>
          {textTemplates.map((template) => (
            <button
              key={template.id}
              type="button"
              onClick={() => {
                setMode("text");
                setEditingText(template);
              }}
              className={`flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium ${
                mode === "text" && editingText?.id === template.id
                  ? "bg-brand-50 text-brand-800"
                  : "hover:bg-ink-50"
              }`}
            >
              <FileText className="h-4 w-4 shrink-0" aria-hidden />
              <span className="min-w-0 truncate">{template.title}</span>
            </button>
          ))}
        </Card>

        {mode === "text" && editingText ? (
          <Card>
            <form action={textAction} className="space-y-4">
              <input type="hidden" name="id" value={editingText.id} />
              <Input
                name="title"
                label="Título"
                defaultValue={editingText.title}
                key={`title-${editingText.id}`}
                required
              />
              <Select
                name="type"
                label="Tipo"
                defaultValue={editingText.type}
                key={`type-${editingText.id}`}
              >
                {Object.entries(TYPE_LABEL)
                  .filter(([value]) =>
                    editingText.type === "consent"
                      ? true
                      : value !== "consent",
                  )
                  .map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
              </Select>
              <Textarea
                name="body"
                label="Texto do modelo"
                defaultValue={editingText.body ?? ""}
                key={`body-${editingText.id}`}
                className="min-h-64"
                hint="Variáveis: {nome}, {cpf}, {telefone}, {data}"
                required
              />
              <label className="flex min-h-12 items-center gap-3 text-sm font-medium">
                <input
                  type="checkbox"
                  name="active"
                  defaultChecked={editingText.active}
                  className="h-5 w-5 accent-brand-600"
                />
                Modelo ativo
              </label>
              <Button type="submit" loading={textPending}>
                Salvar modelo
              </Button>
            </form>
          </Card>
        ) : mode === "text" ? (
          <EmptyTextHint />
        ) : null}
      </div>
    </div>
  );
}

function EmptyTextHint() {
  return (
    <Card>
      <CardDescription>
        Selecione um modelo de uso de imagem ou LGPD à esquerda.
      </CardDescription>
    </Card>
  );
}
