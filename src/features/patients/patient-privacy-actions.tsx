"use client";

import { useState, useTransition } from "react";
import { Download, Trash2, Archive } from "lucide-react";
import { toast } from "sonner";
import {
  archivePatient,
  permanentlyDeletePatient,
  getPatientExportJson,
  restorePatient,
} from "@/features/patients/actions";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

type PatientPrivacyActionsProps = {
  patientId: string;
  patientName: string;
  archived: boolean;
};

export function PatientPrivacyActions({
  patientId,
  patientName,
  archived,
}: PatientPrivacyActionsProps) {
  const [pending, startTransition] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState("");

  function handleExport() {
    startTransition(async () => {
      try {
        const data = await getPatientExportJson(patientId);
        const blob = new Blob([JSON.stringify(data, null, 2)], {
          type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `paciente-${patientId}.json`;
        anchor.click();
        URL.revokeObjectURL(url);
        toast.success("Exportação gerada.");
      } catch {
        toast.error("Não foi possível exportar os dados.");
      }
    });
  }

  return (
    <Card className="space-y-4 border-ink-200">
      <div>
        <CardTitle>Privacidade e LGPD</CardTitle>
        <CardDescription>
          Exporte os dados da paciente ou remova o cadastro quando solicitado.
        </CardDescription>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Button
          type="button"
          variant="secondary"
          loading={pending}
          onClick={handleExport}
        >
          <Download className="h-4 w-4" />
          Exportar dados
        </Button>

        {archived ? (
          <Button
            type="button"
            variant="secondary"
            loading={pending}
            onClick={() => {
              startTransition(async () => {
                const result = await restorePatient(patientId);
                if (result.error) toast.error(result.error);
                else toast.success(result.success ?? "Restaurado.");
              });
            }}
          >
            Restaurar paciente
          </Button>
        ) : (
          <Button
            type="button"
            variant="secondary"
            loading={pending}
            onClick={() => {
              if (
                !window.confirm(
                  `Arquivar ${patientName}? O cadastro sai da listagem principal.`,
                )
              ) {
                return;
              }
              startTransition(async () => {
                const result = await archivePatient(patientId);
                if (result?.error) toast.error(result.error);
              });
            }}
          >
            <Archive className="h-4 w-4" />
            Arquivar
          </Button>
        )}
      </div>

      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4">
        <p className="text-sm font-semibold text-red-800">
          Exclusão definitiva
        </p>
        <p className="mt-1 text-sm text-red-800">
          Apaga paciente, anamnese, evoluções, termos e agendamentos. Digite{" "}
          <strong>EXCLUIR</strong> para confirmar.
        </p>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            value={confirmDelete}
            onChange={(event) => setConfirmDelete(event.target.value)}
            className="h-12 flex-1 rounded-xl border border-red-200 bg-card px-3.5 text-base outline-none focus:border-red-400 focus:ring-4 focus:ring-red-500/15"
            placeholder="EXCLUIR"
            aria-label="Confirmação de exclusão"
          />
          <Button
            type="button"
            variant="danger"
            loading={pending}
            disabled={confirmDelete !== "EXCLUIR"}
            onClick={() => {
              startTransition(async () => {
                const result = await permanentlyDeletePatient(patientId);
                if (result?.error) toast.error(result.error);
              });
            }}
          >
            <Trash2 className="h-4 w-4" />
            Excluir tudo
          </Button>
        </div>
      </div>
    </Card>
  );
}
