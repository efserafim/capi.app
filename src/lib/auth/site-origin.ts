import { headers } from "next/headers";

function normalizeOrigin(value: string) {
  return value.trim().replace(/\/$/, "");
}

function originFromHost(host: string, protoHint?: string | null) {
  const cleanHost = host.trim().replace(/\/$/, "");
  if (!cleanHost) return null;
  const isLocal =
    cleanHost.startsWith("localhost") ||
    cleanHost.startsWith("127.0.0.1") ||
    cleanHost.startsWith("[::1]");
  const proto = protoHint?.trim() || (isLocal ? "http" : "https");
  return normalizeOrigin(`${proto}://${cleanHost}`);
}

/**
 * Origem pública do app para links de e-mail / auth.
 * Prefere o host do request atual (cadastro na Netlify → link Netlify;
 * cadastro em localhost → link localhost).
 */
export async function getSiteOrigin() {
  try {
    const h = await headers();
    const forwardedHost = h.get("x-forwarded-host");
    const host = forwardedHost || h.get("host");
    const proto = h.get("x-forwarded-proto");
    const fromRequest = host ? originFromHost(host, proto) : null;
    if (fromRequest) {
      return fromRequest;
    }
  } catch {
    // Fora de um request (ex.: script)
  }

  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return normalizeOrigin(configured);
  }

  // Netlify injeta URL / DEPLOY_PRIME_URL no build e no runtime
  const netlifyUrl =
    process.env.URL?.trim() || process.env.DEPLOY_PRIME_URL?.trim();
  if (netlifyUrl) {
    return normalizeOrigin(netlifyUrl);
  }

  if (process.env.VERCEL_URL) {
    return normalizeOrigin(`https://${process.env.VERCEL_URL}`);
  }

  return "http://localhost:3000";
}

export async function getAuthCallbackUrl(next = "/aguardando-liberacao") {
  const path = next.startsWith("/") ? next : `/${next}`;
  const origin = await getSiteOrigin();
  return `${origin}/auth/callback?next=${encodeURIComponent(path)}`;
}
