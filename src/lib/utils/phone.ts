/** Mantém apenas dígitos do telefone */
export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

/** Formata telefone BR para exibição: (11) 98765-4321 */
export function formatPhoneDisplay(value: string): string {
  const digits = digitsOnly(value).slice(0, 11);

  if (digits.length <= 2) {
    return digits.length ? `(${digits}` : "";
  }

  if (digits.length <= 6) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }

  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }

  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

/** Link wa.me com DDI 55 quando necessário */
export function whatsappUrl(phone: string, text?: string): string {
  let digits = digitsOnly(phone);
  if (!digits.startsWith("55") && digits.length >= 10) {
    digits = `55${digits}`;
  }

  const base = `https://wa.me/${digits}`;
  if (!text) {
    return base;
  }

  return `${base}?text=${encodeURIComponent(text)}`;
}
