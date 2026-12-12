import { buildPasswordRecoveryEmailHtml } from "@/features/auth/recovery-email-html";
import { buildWelcomeConfirmEmailHtml } from "@/features/auth/welcome-email-html";
import { getSiteOrigin } from "@/lib/auth/site-origin";
import { createServiceClient } from "@/lib/supabase/admin";

type SendOptions = {
  password?: string;
};

function mapLinkType(
  verificationType: string | undefined,
  fallback: "signup" | "magiclink" | "recovery",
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

function buildCallbackUrl(
  siteOrigin: string,
  tokenHash: string,
  type: string,
  nextPath: string,
) {
  return `${siteOrigin}/auth/callback?token_hash=${encodeURIComponent(tokenHash)}&type=${encodeURIComponent(type)}&next=${encodeURIComponent(nextPath)}`;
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

  return buildCallbackUrl(siteOrigin, tokenHash, type, nextPath);
}

async function createRecoveryLink(email: string) {
  const service = createServiceClient();
  const nextPath = "/nova-senha";
  const siteOrigin = await getSiteOrigin();
  const redirectTo = `${siteOrigin}/auth/callback?next=${encodeURIComponent(nextPath)}`;

  const generated = await service.auth.admin.generateLink({
    type: "recovery",
    email,
    options: { redirectTo },
  });

  if (generated.error || !generated.data.properties?.hashed_token) {
    const message = generated.error?.message?.toLowerCase() ?? "";
    if (
      message.includes("user not found") ||
      message.includes("unable to find") ||
      message.includes("no user")
    ) {
      return null;
    }
    throw new Error(
      generated.error?.message ||
        "Não foi possível gerar o link de recuperação.",
    );
  }

  const type = mapLinkType(
    generated.data.properties.verification_type,
    "recovery",
  );
  const tokenHash = generated.data.properties.hashed_token;
  return buildCallbackUrl(siteOrigin, tokenHash, type, nextPath);
}

async function sendWithBrevo(input: {
  to: string;
  subject: string;
  htmlContent: string;
}) {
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
      to: [{ email: input.to }],
      subject: input.subject,
      htmlContent: input.htmlContent,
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
  await sendWithBrevo({
    to: normalized,
    subject: "Bem-vinda ao capi. — confirme seu e-mail",
    htmlContent: buildWelcomeConfirmEmailHtml(confirmationUrl),
  });
}

/** Envia recuperação via Brevo. Retorna false se a conta não existir. */
export async function sendPasswordResetEmail(email: string) {
  const normalized = email.trim().toLowerCase();
  const recoveryUrl = await createRecoveryLink(normalized);
  if (!recoveryUrl) {
    return false;
  }

  await sendWithBrevo({
    to: normalized,
    subject: "capi. — redefinir sua senha",
    htmlContent: buildPasswordRecoveryEmailHtml(recoveryUrl),
  });
  return true;
}
