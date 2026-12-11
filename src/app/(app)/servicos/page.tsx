import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ServicesManager } from "@/features/services/services-manager";
import { listServices } from "@/features/services/queries";

export const metadata: Metadata = {
  title: "Serviços",
};

export default async function ServicosPage() {
  const services = await listServices();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Serviços"
        description="Cadastre procedimentos com valor e duração para usar na agenda."
      />
      <ServicesManager services={services} />
    </div>
  );
}
