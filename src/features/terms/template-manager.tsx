"use client";

import { useActionState, useEffect, useMemo, useState, useTransition } from "react";
import {
  ArrowLeft,
  FileText,
  Library,
  Plus,
  Shield,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { toast } from "sonner";
import {
  importProcedureLibrary,
  saveTermTemplate,
  type TermActionState,
} from "@/features/terms/actions";
import {
  DEFAULT_IMAGE_USE_TEMPLATE,
  DEFAULT_LGPD_TEMPLATE,
  PROCEDURE_TERM_LIBRARY,
} from "@/features/terms/defaults";
import type { TermTemplateWithUrl } from "@/features/terms/queries";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils/cn";
import type { TermType } from "@/lib/supabase/types";

const initialState: TermActionState = {};

type Filter = "all" | TermType;

const TYPE_META: Record<
  TermType,
  {
    label: string;
    short: string;
    hint: string;
    icon: typeof FileText;
    tone: string;
    badge: string;
  }
> = {
  consent: {
    label: "Procedimento",
    short: "Procedimento",
    hint: "TCLE por procedimento estético",
    icon: Stethoscope,
    tone: "from-[#F3E4DC] to-[#F7EFEA] text-[#8B4A3C]",
    badge: "bg-[#F0D5CE] text-[#7A3E34]",
  },
  image_use: {
    label: "Uso de imagem",
    short: "Imagem",
    hint: "Autorização de uso de imagem",
    icon: Sparkles,
    tone: "from-[#E8EEF7] to-[#F2F5FA] text-[#3D5270]",
    badge: "bg-[#DCE6F5] text-[#35506E]",
  },
  lgpd: {
    label: "LGPD",
    short: "LGPD",
    hint: "Consentimento de dados pessoais",
    icon: Shield,
    tone: "from-[#E6F0EA] to-[#F1F7F3] text-[#355C48]",
    badge: "bg-[#D5E8DC] text-[#2F5A43]",
  },
};

const VARIABLE_HINT =
  "Variáveis: {nome}, {cpf}, {telefone}, {data}, {profissional}, {titulo_profissional}, {registro}";

type View =
  | { kind: "list" }
  | { kind: "choose" }
  | { kind: "library" }
  | {
      kind: "form";
      type: TermType;
      template?: TermTemplateWithUrl;
      presetTitle?: string;
      presetBody?: string;
    };

function defaultBodyFor(type: TermType) {
  if (type === "image_use") return DEFAULT_IMAGE_USE_TEMPLATE.body;
  if (type === "lgpd") return DEFAULT_LGPD_TEMPLATE.body;
  return `1. DESCRIÇÃO DO PROCEDIMENTO
Descreva o procedimento aqui.

2. RISCOS E REAÇÕES
Liste os riscos.

3. CONTRAINDICAÇÕES
Liste as contraindicações.

4. CUIDADOS PÓS-PROCEDIMENTO
Liste os cuidados.

Declaro que:
• Recebi explicações claras sobre o procedimento, benefícios, riscos e cuidados necessários;
• Tive oportunidade de esclarecer minhas dúvidas;
• Informei corretamente minhas condições de saúde;
• Estou ciente de que os resultados variam e que não há garantia de resultado.

Profissional responsável: {profissional}
Registro profissional: {registro}
Data: {data}`;
}

function defaultTitleFor(type: TermType) {
  if (type === "image_use") return DEFAULT_IMAGE_USE_TEMPLATE.title;
  if (type === "lgpd") return DEFAULT_LGPD_TEMPLATE.title;
  return "Novo procedimento";
}

export function TemplateManager({
  templates,
}: {
  templates: TermTemplateWithUrl[];
}) {
  const textTemplates = useMemo(
    () => templates.filter((template) => template.source !== "pdf"),
    [templates],
  );

  const [view, setView] = useState<View>({ kind: "list" });
  const [filter, setFilter] = useState<Filter>("all");
  const [importPending, startImport] = useTransition();

  const [state, formAction, pending] = useActionState(
    saveTermTemplate,
    initialState,
  );

  const missingLibraryCount = useMemo(() => {
    const titles = new Set(
      textTemplates
        .filter((item) => item.type === "consent")
        .map((item) => item.title.trim().toLowerCase()),
    );
    return PROCEDURE_TERM_LIBRARY.filter(
      (item) => !titles.has(item.title.trim().toLowerCase()),
    ).length;
  }, [textTemplates]);

  const counts = useMemo(() => {
    return {
      all: textTemplates.length,
      consent: textTemplates.filter((item) => item.type === "consent").length,
      image_use: textTemplates.filter((item) => item.type === "image_use")
        .length,
      lgpd: textTemplates.filter((item) => item.type === "lgpd").length,
    };
  }, [textTemplates]);

  const visible = useMemo(() => {
    const list =
      filter === "all"
        ? textTemplates
        : textTemplates.filter((item) => item.type === filter);
    return [...list].sort((a, b) => {
      if (a.type !== b.type) {
        const order: TermType[] = ["consent", "image_use", "lgpd"];
        return order.indexOf(a.type) - order.indexOf(b.type);
      }
      return a.title.localeCompare(b.title, "pt-BR");
    });
  }, [textTemplates, filter]);

  useEffect(() => {
    if (state.success) {
      toast.success(state.success);
      setView({ kind: "list" });
    }
    if (state.error) toast.error(state.error);
  }, [state]);

  function startCreate(type: TermType) {
    if (type === "consent") {
      setView({ kind: "library" });
      return;
    }
    setView({ kind: "form", type });
  }

  function importLibrary() {
    startImport(async () => {
      const result = await importProcedureLibrary();
      if (result.error) toast.error(result.error);
      if (result.success) toast.success(result.success);
    });
  }

  if (view.kind === "choose") {
    return (
      <div className="space-y-5">
        <EditorChrome
          title="Novo termo"
          description="Escolha o tipo. Procedimento abre a biblioteca de TCLEs."
          onBack={() => setView({ kind: "list" })}
        />
        <div className="grid gap-3 sm:grid-cols-3">
          {(Object.keys(TYPE_META) as TermType[]).map((type) => {
            const meta = TYPE_META[type];
            const Icon = meta.icon;
            return (
              <button
                key={type}
                type="button"
                onClick={() => startCreate(type)}
                className="group flex min-h-[10rem] flex-col items-start gap-3 rounded-[1.5rem] border border-ink-100/80 bg-card p-5 text-left shadow-card transition hover:-translate-y-0.5 hover:border-brand-200"
              >
                <span
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br",
                    meta.tone,
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="text-lg font-semibold tracking-tight text-ink-900">
                  {meta.label}
                </span>
                <span className="text-sm leading-relaxed text-ink-500">
                  {meta.hint}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (view.kind === "library") {
    return (
      <div className="space-y-5">
        <EditorChrome
          title="TCLE de procedimento"
          description="Use um modelo pronto ou comece do zero. Depois você edita o texto."
          onBack={() => setView({ kind: "choose" })}
        />
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base">Começar do zero</CardTitle>
            <CardDescription>
              Abre um rascunho com seções típicas de consentimento.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setView({ kind: "form", type: "consent" })}
          >
            Criar em branco
          </Button>
        </Card>
        <div className="grid gap-3 sm:grid-cols-2">
          {PROCEDURE_TERM_LIBRARY.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() =>
                setView({
                  kind: "form",
                  type: "consent",
                  presetTitle: item.title,
                  presetBody: item.body,
                })
              }
              className="rounded-[1.35rem] border border-ink-100/80 bg-card p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:border-brand-200"
            >
              <p className="text-sm font-semibold text-ink-900">{item.title}</p>
              <p className="mt-1 line-clamp-2 text-xs text-ink-500">
                {item.body.slice(0, 120)}…
              </p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (view.kind === "form") {
    const editing = view.template;
    const type = editing?.type ?? view.type;
    const meta = TYPE_META[type];

    return (
      <div className="space-y-5">
        <EditorChrome
          title={editing ? `Editar — ${meta.label}` : `Novo — ${meta.label}`}
          description={VARIABLE_HINT}
          onBack={() => setView({ kind: "list" })}
        />
        <Card>
          <form action={formAction} className="space-y-4">
            {editing ? (
              <input type="hidden" name="id" value={editing.id} />
            ) : null}
            <input type="hidden" name="type" value={type} />
            <Input
              name="title"
              label="Título / procedimento"
              defaultValue={
                editing?.title ?? view.presetTitle ?? defaultTitleFor(type)
              }
              key={`title-${editing?.id ?? view.presetTitle ?? type}`}
              required
            />
            <Textarea
              name="body"
              label="Texto do TCLE"
              defaultValue={
                editing?.body ?? view.presetBody ?? defaultBodyFor(type)
              }
              key={`body-${editing?.id ?? view.presetTitle ?? type}`}
              className="min-h-80"
              hint={VARIABLE_HINT}
              required
            />
            <label className="flex min-h-12 items-center gap-3 rounded-2xl border border-ink-100 bg-ink-50/70 px-4 text-sm font-medium">
              <input
                type="checkbox"
                name="active"
                defaultChecked={editing?.active ?? true}
                className="h-5 w-5 accent-brand-600"
              />
              Modelo ativo (aparece na ficha da paciente)
            </label>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button type="submit" loading={pending}>
                {editing ? "Salvar termo" : "Criar termo"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setView({ kind: "list" })}
              >
                Cancelar
              </Button>
            </div>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 rounded-[1.5rem] border border-ink-100/80 bg-card p-4 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", "Todos"],
              ["consent", "Procedimento"],
              ["image_use", "Imagem"],
              ["lgpd", "LGPD"],
            ] as const
          ).map(([value, label]) => (
            <Button
              key={value}
              type="button"
              size="sm"
              variant={filter === value ? "primary" : "secondary"}
              onClick={() => setFilter(value)}
            >
              {label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] font-bold",
                  filter === value
                    ? "bg-white/20 text-white"
                    : "bg-ink-100 text-ink-500",
                )}
              >
                {counts[value]}
              </span>
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {missingLibraryCount > 0 ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              loading={importPending}
              onClick={importLibrary}
            >
              <Library className="h-4 w-4" />
              Modelos prontos ({missingLibraryCount})
            </Button>
          ) : null}
          <Button type="button" onClick={() => setView({ kind: "choose" })}>
            <Plus className="h-4 w-4" />
            Novo termo
          </Button>
        </div>
      </div>

      {visible.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 py-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-50 to-[#F7EFEA] text-brand-800">
            <FileText className="h-6 w-6" aria-hidden />
          </span>
          <CardTitle>Nenhum termo por aqui</CardTitle>
          <CardDescription className="max-w-sm">
            Importe os TCLEs prontos ou crie o primeiro modelo.
          </CardDescription>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {missingLibraryCount > 0 ? (
              <Button
                type="button"
                variant="secondary"
                loading={importPending}
                onClick={importLibrary}
              >
                <Library className="h-4 w-4" />
                Adicionar modelos prontos
              </Button>
            ) : null}
            <Button type="button" onClick={() => setView({ kind: "choose" })}>
              <Plus className="h-4 w-4" />
              Criar termo
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((template) => {
            const meta = TYPE_META[template.type];
            const Icon = meta.icon;
            return (
              <button
                key={template.id}
                type="button"
                onClick={() =>
                  setView({
                    kind: "form",
                    type: template.type,
                    template,
                  })
                }
                className="group flex min-h-[9.5rem] flex-col items-start gap-4 rounded-[1.5rem] border border-ink-100/80 bg-card p-5 text-left shadow-card transition hover:-translate-y-0.5 hover:border-brand-200"
              >
                <div className="flex w-full items-start justify-between gap-3">
                  <span
                    className={cn(
                      "flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br",
                      meta.tone,
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                      template.active
                        ? "bg-[#E6F0EA] text-[#2F5A43]"
                        : "bg-ink-100 text-ink-500",
                    )}
                  >
                    {template.active ? "Ativo" : "Inativo"}
                  </span>
                </div>
                <div className="min-w-0 space-y-2">
                  <p className="line-clamp-2 text-base font-semibold tracking-tight text-ink-900">
                    {template.title}
                  </p>
                  <span
                    className={cn(
                      "inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold",
                      meta.badge,
                    )}
                  >
                    {meta.short}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function EditorChrome({
  title,
  description,
  onBack,
}: {
  title: string;
  description: string;
  onBack: () => void;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-[1.5rem] border border-ink-100/80 bg-card p-4 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="min-w-0">
        <button
          type="button"
          onClick={onBack}
          className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </button>
        <h2 className="truncate text-xl font-semibold tracking-tight text-ink-900 sm:text-2xl">
          {title}
        </h2>
        <p className="mt-1 text-sm text-ink-500">{description}</p>
      </div>
      <Button type="button" variant="secondary" size="sm" onClick={onBack}>
        Fechar
      </Button>
    </div>
  );
}
