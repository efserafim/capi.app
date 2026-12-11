export function getSiteOrigin() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/$/, "");
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL.replace(/\/$/, "")}`;
  }

  return "http://localhost:3000";
}

export function getAuthCallbackUrl(next = "/aguardando-liberacao") {
  const path = next.startsWith("/") ? next : `/${next}`;
  return `${getSiteOrigin()}/auth/callback?next=${encodeURIComponent(path)}`;
}
