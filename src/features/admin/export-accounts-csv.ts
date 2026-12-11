import type { AdminAccountRow } from "@/features/admin/queries";

function csvEscape(value: string) {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replaceAll('"', '""')}"`;
  }
  return value;
}

export function accountsToCsv(accounts: AdminAccountRow[]) {
  const header = [
    "id",
    "email",
    "nome",
    "telefone",
    "clinica",
    "papel",
    "status_acesso",
    "email_verificado",
    "pacientes",
    "criada_em",
    "ultimo_acesso",
    "liberada_em",
    "observacao",
  ];

  const rows = accounts.map((account) =>
    [
      account.id,
      account.email,
      account.fullName ?? "",
      account.phone ?? "",
      account.clinicName ?? "",
      account.role,
      account.accessStatus,
      account.emailConfirmed ? "sim" : "nao",
      String(account.patientCount),
      account.createdAt,
      account.lastSignInAt ?? "",
      account.liberatedAt ?? "",
      account.accessNote ?? "",
    ]
      .map(csvEscape)
      .join(","),
  );

  return [header.join(","), ...rows].join("\n");
}

export function downloadAccountsCsv(accounts: AdminAccountRow[]) {
  const csv = accountsToCsv(accounts);
  const blob = new Blob([`\uFEFF${csv}`], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 10);
  anchor.href = url;
  anchor.download = `capi-contas-${stamp}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}
