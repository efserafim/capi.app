import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";

export default function PatientNotFound() {
  return (
    <EmptyState
      title="Paciente não encontrado"
      description="O cadastro pode ter sido excluído ou o link está incorreto."
      action={
        <Link
          href="/pacientes"
          className="inline-flex h-12 items-center justify-center rounded-2xl bg-brand-600 px-5 font-semibold text-white"
        >
          Voltar para pacientes
        </Link>
      }
    />
  );
}
