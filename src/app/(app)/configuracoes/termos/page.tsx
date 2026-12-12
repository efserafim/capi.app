import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { listTermTemplatesWithUrls } from "@/features/terms/queries";
import { TemplateManager } from "@/features/terms/template-manager";

export const metadata: Metadata = {
  title: "Termos",
};

export default async function TermosConfigPage() {
  const templates = await listTermTemplatesWithUrls();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/configuracoes"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Configurações
        </Link>
        <div className="mt-3">
          <PageHeader
            title="Termos"
            description="TCLEs por procedimento, uso de imagem e LGPD. Importe os modelos prontos ou crie os seus."
          />
        </div>
      </div>
      <TemplateManager templates={templates} />
    </div>
  );
}
