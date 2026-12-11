/** E-mails bootstrap de admin (CAP_ADMIN_EMAILS), sem dependências pesadas. */
export function getAdminEmails(): string[] {
  const raw = process.env.CAP_ADMIN_EMAILS ?? "";
  return raw
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}
