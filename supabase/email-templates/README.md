# E-mails Auth (Brevo + Supabase)

O app envia o e-mail de boas-vindas/confirmação pela **API da Brevo** (mais confiável que o SMTP do Auth).

No `.env.local`:

```
BREVO_API_KEY=sua_api_key
BREVO_SENDER_EMAIL=seu_email_verificado_na_brevo
BREVO_SENDER_NAME=capi.
```

API key: Brevo → **SMTP & API** → aba **API keys** → Generate.

Depois reinicie o `npm run dev`.

## 1. Brevo — remetente

1. No Brevo: **Senders, Domains & Dedicated IPs** (ou **Senders**).
2. Adicione um remetente (ex.: seu Gmail/Hotmail **ou** e-mail do domínio).
3. Confirme o e-mail pelo link que a Brevo enviar.
4. Se tiver domínio próprio: autentique o domínio (SPF/DKIM) — melhor entrega. Sem domínio, o free ainda funciona com remetente verificado.

## 2. Brevo — chave SMTP

1. Abra **SMTP & API** → aba **SMTP**.
2. Anote:
   - **Server:** `smtp-relay.brevo.com`
   - **Port:** `587`
   - **Login / Username:** (termina em `@smtp-brevo.com`)
   - **SMTP key:** gere uma chave (não use a API key REST)
3. Guarde a SMTP key; ela só aparece na criação.

## 3. Supabase — SMTP

1. **Authentication → Emails → Set up SMTP** (ou SMTP Settings).
2. Preencha:

| Campo | Valor |
| --- | --- |
| Enable custom SMTP | ligado |
| Host | `smtp-relay.brevo.com` |
| Port | `587` |
| Username | login SMTP da Brevo (`…@smtp-brevo.com`) |
| Password | SMTP key da Brevo |
| Sender email | o e-mail **verificado** na Brevo |
| Sender name | `capi.` |

3. Salve.

## 4. Supabase — confirmação e URLs

1. **Authentication → Sign In / Providers → Email** → ative **Confirm email**.
2. **Authentication → URL Configuration**:
   - Site URL: em produção use a URL pública do app (a carinha do e-mail depende disso)
   - Redirect URLs: `http://localhost:3000/auth/callback` e a de produção
3. **Authentication → Emails → Confirm sign up** → cole `confirm-signup.html`  
   Assunto: `Bem-vinda ao capi. — confirme seu e-mail`  
   A carinha usa URL pública no Storage (`brand-public/capi-logo.jpg`), para aparecer mesmo com Site URL em localhost.

## 5. Teste

1. Cadastre um e-mail **novo** no app (`/cadastro`).
2. Confira a caixa de entrada/spam.
3. No Brevo: **Transactional → Email logs** (ou Logs) para ver se saiu.

Se falhar: username/senha SMTP trocados, remetente não verificado, ou porta errada.
