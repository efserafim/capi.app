import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { HelpCenter } from "@/features/help/help-center";

export const metadata: Metadata = {
  title: "Central de ajuda",
};

export default function AjudaPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Central de ajuda"
        description="Encontre respostas para dúvidas do dia a dia."
      />
      <HelpCenter />
    </div>
  );
}
