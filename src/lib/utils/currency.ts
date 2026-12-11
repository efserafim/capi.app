/** Formata centavos (inteiro) como BRL, ex.: 15000 → "R$ 150,00" */
export function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

/** Converte string monetária pt-BR ou número em reais para centavos */
export function parseCurrencyToCents(value: string | number): number {
  if (typeof value === "number") {
    return Math.round(value * 100);
  }

  const normalized = value
    .replace(/\s/g, "")
    .replace(/R\$/gi, "")
    .replace(/\./g, "")
    .replace(",", ".")
    .trim();

  const amount = Number.parseFloat(normalized);
  if (Number.isNaN(amount)) {
    return 0;
  }

  return Math.round(amount * 100);
}
