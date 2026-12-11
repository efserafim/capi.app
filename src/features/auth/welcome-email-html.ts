const LOGO_URL =
  "https://amnytmsdtpxjmrfaguni.supabase.co/storage/v1/object/public/brand-public/capi-logo.jpg";

export function buildWelcomeConfirmEmailHtml(confirmationUrl: string) {
  const safeUrl = confirmationUrl.replaceAll('"', "%22");

  return `<!DOCTYPE html>
<html lang="pt-BR">
  <body style="margin:0;padding:0;background:#F3EBE6;color:#3A2A24;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F3EBE6;padding:40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#FFFFFF;border-radius:32px;border:1px solid rgba(58,42,36,0.08);box-shadow:0 12px 36px rgba(58,42,36,0.07);overflow:hidden;">
            <tr>
              <td style="background:linear-gradient(135deg,#F8EBE7 0%,#F0D5CE 55%,#E3B2A6 100%);padding:36px 28px 28px;text-align:center;">
                <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 auto;">
                  <tr>
                    <td style="vertical-align:middle;padding-right:12px;">
                      <img src="${LOGO_URL}" width="44" height="44" alt="capi." style="display:block;width:44px;height:44px;border-radius:999px;border:2px solid rgba(255,255,255,0.85);object-fit:cover;" />
                    </td>
                    <td style="vertical-align:middle;text-align:left;">
                      <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:1;font-weight:600;letter-spacing:-0.03em;color:#3A2A24;">
                        capi<span style="color:#A34E40;">.</span>
                      </p>
                    </td>
                  </tr>
                </table>
                <div style="margin:28px auto 0;width:128px;height:128px;">
                  <img src="${LOGO_URL}" width="128" height="128" alt="Mascote Capi" style="display:block;width:128px;height:128px;border-radius:999px;border:4px solid rgba(255,255,255,0.8);object-fit:cover;box-shadow:0 24px 60px rgba(163,78,64,0.18);" />
                </div>
                <p style="margin:22px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#8C4035;">
                  Capi / Gestão de Estética
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:36px 28px 40px;">
                <p style="margin:0 0 10px;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#A34E40;">
                  Acesso ao estúdio
                </p>
                <h1 style="margin:0 0 14px;font-family:Georgia,'Times New Roman',serif;font-size:34px;line-height:1.1;font-weight:600;letter-spacing:-0.03em;color:#3A2A24;">
                  Bem-vinda ao capi.
                </h1>
                <p style="margin:0 0 18px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.65;color:#6F5B52;">
                  Sua conta foi criada. Confirme o e-mail para proteger o acesso e, em seguida, aguarde a liberação de uso do estúdio.
                </p>
                <p style="margin:0 0 28px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.65;color:#6F5B52;">
                  Mais tempo para cuidar — a gente cuida da gestão.
                </p>
                <table role="presentation" cellspacing="0" cellpadding="0">
                  <tr>
                    <td style="border-radius:999px;background:#A34E40;box-shadow:0 10px 24px rgba(163,78,64,0.22);">
                      <a href="${safeUrl}" style="display:inline-block;padding:14px 24px;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:700;color:#FFFFFF;text-decoration:none;">
                        Confirmar meu e-mail →
                      </a>
                    </td>
                  </tr>
                </table>
                <p style="margin:28px 0 0;padding-top:22px;border-top:1px solid #E4D5CC;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.55;color:#9A8478;">
                  Se você não criou esta conta, ignore este e-mail.
                </p>
              </td>
            </tr>
          </table>
          <p style="margin:20px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#9A8478;">
            capi. · gestão do seu estúdio
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
