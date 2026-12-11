import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { listTermTemplatesWithUrls } from "@/features/terms/queries";
import { TemplateManager } from "@/features/terms/template-manager";

export const metadata: Metadata = {
  title: "Modelos de termo",
};

export default async function TermosConfigPage() {
  const templates = await listTermTemplatesWithUrls();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/configuracoes"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500"
        >
          <ArrowLeft className="h-4 w-4" />
          Configurações
        </Link>
        <h1 className="mt-3 text-2xl font-bold text-ink-900">
          Modelos de termo
        </h1>
        <p className="mt-1 text-sm text-ink-500">
          Procedimento: importe seu PDF. Uso de imagem e LGPD: edite o texto.
        </p>
      </div>
      <TemplateManager templates={templates} />
    </div>
  );
}
