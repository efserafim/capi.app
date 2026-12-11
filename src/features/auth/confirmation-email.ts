import { buildWelcomeConfirmEmailHtml } from "@/features/auth/welcome-email-html";
import { getSiteOrigin } from "@/lib/auth/site-origin";
import { createServiceClient } from "@/lib/supabase/admin";

type SendOptions = {
  password?: string;
};

function mapLinkType(
  verificationType: string | undefined,
  fallback: "signup" | "magiclink",
) {
  if (
    verificationType === "signup" ||
    verificationType === "invite" ||
    verificationType === "magiclink" ||
    verificationType === "recovery" ||
    verificationType === "email_change" ||
    verificationType === "email"
  ) {
    return verificationType;
  }
  return fallback;
}

async function createConfirmationLink(email: string, password?: string) {
  const service = createServiceClient();
  const nextPath = "/aguardando-liberacao";
  const siteOrigin = await getSiteOrigin();
  const redirectTo = `${siteOrigin}/auth/callback?next=${encodeURIComponent(nextPath)}`;

  const generated = password
    ? await service.auth.admin.generateLink({
        type: "signup",
        email,
        password,
        options: { redirectTo },
      })
    : await service.auth.admin.generateLink({
        type: "magiclink",
        email,
        options: { redirectTo },
      });

  if (generated.error || !generated.data.properties?.hashed_token) {
    throw new Error(
      generated.error?.message ||
        "Não foi possível gerar o link de confirmação.",
    );
  }

  const type = mapLinkType(
    generated.data.properties.verification_type,
    password ? "signup" : "magiclink",
  );
  const tokenHash = generated.data.properties.hashed_token;

  return `${siteOrigin}/auth/callback?token_hash=${encodeURIComponent(tokenHash)}&type=${encodeURIComponent(type)}&next=${encodeURIComponent(nextPath)}`;
}

async function sendWithBrevo(to: string, confirmationUrl: string) {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim();
  const senderName = process.env.BREVO_SENDER_NAME?.trim() || "capi.";

  if (!apiKey || !senderEmail) {
    throw new Error(
      "Configure BREVO_API_KEY e BREVO_SENDER_EMAIL no .env.local para enviar o e-mail.",
    );
  }

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: { email: senderEmail, name: senderName },
      to: [{ email: to }],
      subject: "Bem-vinda ao capi. — confirme seu e-mail",
      htmlContent: buildWelcomeConfirmEmailHtml(confirmationUrl),
    }),
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as {
      message?: string;
    } | null;
    throw new Error(
      payload?.message ||
        `Brevo recusou o envio (HTTP ${response.status}). Confira remetente e API key.`,
    );
  }
}

export async function sendSignupConfirmationEmail(
  email: string,
  options: SendOptions = {},
) {
  const normalized = email.trim().toLowerCase();
  const confirmationUrl = await createConfirmationLink(
    normalized,
    options.password,
  );
  await sendWithBrevo(normalized, confirmationUrl);
}
