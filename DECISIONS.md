# Decisões do projeto

## Refino visual da landing (2026-12-12)

- Hero: título com `max-w` em `ch` para quebrar em “Mais tempo / para cuidar.”; Capi fora da tela do mockup.
- Recursos em bento (Agenda em destaque) com miniaturas HTML/CSS.
- Passos com linha de progresso (vertical no mobile); FAQ em `details`/`summary`.
- Faixa final terracota escura (`--lp-band`), botão branco e mascote na borda.
- Tokens `--lp-*` em `landing-motion.css` (raio, sombra, padding de seção).

## Motion da landing (2026-12-12)

- Só CSS + `IntersectionObserver` (`landing-motion.css` / `LandingMotion`); sem lib de motion.
- Classe `js-motion` no `<html>` só com JS e sem `prefers-reduced-motion` — sem JS o conteúdo fica visível.
- Título do hero anima só `translateY` (opacity 1) para não atrasar LCP.
- Mockup do hero: barra de status de celular (não chrome de browser); sem `overflow` no card do hero para evitar emenda no mascote.

## Refino da landing (2026-12-12)

- Hero com prévia mobile do painel + Capi pequena no canto; CTAs terracota com texto branco.
- `/privacidade` e `/termos` públicos (rascunho jurídico); links no rodapé e no cadastro.
- Nomenclatura visível: sempre “Capi”, nunca “capivara”. Mockup usa `app.usecapi.app`.

## Recuperação de senha via Brevo (2026-12-12)

- `requestPasswordReset` gera link `recovery` (admin `generateLink`) e envia HTML pela Brevo — mesmo padrão do cadastro.
- Link de e-mail abre `/nova-senha` no layout de auth (não no painel). Cookie `capi_pw_recovery` bloqueia o resto do app; ao salvar a senha, a sessão é encerrada e a pessoa volta ao login.

## Refino responsivo (2026-12-12)

- Sidebar/desktop a partir de `lg` (1024px); tablet e iPad em retrato usam header + bottom nav com mais área útil.
- Safe-area (notch/home indicator), padding tipográfico e abas com scroll suave no mobile.
- Viewport sem `maximumScale: 1` para zoom acessível em tablet.

## TCLEs por procedimento (2026-12-12)

- Biblioteca de 7 consentimentos clínicos (limpeza, peeling, microagulhamento, PEIM, toxina, bioestimulador, preenchimento labial), editáveis no app.
- Perfil: `professional_title` e `professional_registry` entram no PDF e nas variáveis `{profissional}`, `{titulo_profissional}`, `{registro}`.
- PDF redesenhado como TCLE (cabeçalho clínico, seções, duas assinaturas).
- Botão “Modelos prontos” importa só os títulos que ainda faltam.
- Migration: `20261212100000_professional_credentials.sql`.

## Branding do Início (2026-12-11)

- Em Configurações → Perfil: logo substitui a capivara no círculo do banner; banner personalizado substitui a foto de fundo.
- Coluna `profiles.banner_path` (migration `20261211194500_clinic_banner.sql`). Sem upload, mantém assets padrão `/brand/capi-coffee.jpg` e `/brand/welcome-studio.jpg`.

## Termos (texto + assinatura) (2026-12-11)

- Todos os tipos (`consent`, `image_use`, `lgpd`) são modelos em texto editável no app; a paciente assina no canvas e o PDF sai via jsPDF.
- Assinatura da profissional é opcional (`professional_signature_path`); migration `20261211193000_professional_term_signature.sql`.
- Dá para criar vários termos de cada tipo em Configurações → Termos (lista + “Novo termo”).
- Upload de PDF de procedimento foi descontinuado; colunas `source` / `pdf_path` / `signed_pdf_path` permanecem no banco só por compatibilidade com registros antigos.

## Admin da plataforma (2026-12-10)

- Perfis ganham `role` (`user` | `admin`) e `access_status` (`pending` | `active` | `blocked`).
- Novas contas nascem `pending` e vão para `/aguardando-liberacao` até liberação manual.
- Contas já existentes na migration ficam `active`.
- Admin: e-mails em `CAP_ADMIN_EMAILS` + `SUPABASE_SERVICE_ROLE_KEY`; painel em `/admin`.
- `CAP_ADMIN_EMAILS` libera `/admin` mesmo se o `role` no banco atrasar.
- Trigger de privilégios ignora `auth.uid() is null` (service role) para updates de liberação.
- Liberação/bloqueio é manual no painel; verificação de e-mail vem do Auth.
- Área `(platform)` tem shell próprio (Administração do site), sem sidebar de estúdio.
- Admin também cria contas, abre detalhe em `/admin/contas/[id]`, gera senha temporária, marca e-mail verificado, exporta CSV e exclui conta (exceto admin).
- Cadastro cria a conta **sem** auto-confirmar e-mail; o app gera `hashed_token` (`generateLink`) e envia o HTML via **API Brevo**, com link em `/auth/callback?token_hash=…&type=…` (PKCE `code` também é aceito).
- Tela `/verificar-email` permite reenvio. Template Supabase de referência usa `TokenHash` no mesmo callback.

## Prioridade operacional (2026-12-10)

- Início: bloco “Confirmar presença” com WhatsApp em 1 toque (Confirmar + Lembrete).
- Financeiro: tabela `expenses` com categorias; KPI de lucro = recebido − despesas.
- Perfil do estúdio em Configurações (`clinic_name`, `phone`, `logo_path`) aparece na sidebar/menu e no PDF dos termos.
- Recuperação de senha redireciona para `/nova-senha` após o callback.

## Modo noturno (2026-04-09)

- Tema claro/escuro via classe `.dark` no `html`, tokens CSS invertidos e toggle com persistência em `localStorage` (`capi-theme`).
- Preferência do sistema como padrão quando não houver escolha salva.

## Paleta sem painéis cacau escuros (2026-04-09)

- Removidos fundos marrom/cacau sólidos (hero, auth, CTA, banner).
- Destaques voltam a areia `#F3EBE6`, blush `#F0D5CE` e terracota `#A34E40`; texto cacau só em tipografia.

## Inspiração Capivara Studio (2026-04-09)

- Auth em split-screen (form à esquerda, painel cacau à direita), mantendo marca Capi.
- `/resumo` apresenta layout financeiro (KPIs, extrato, ranking) e despesas com lucro do período.
- `/ajuda` é central de ajuda leve; item na sidebar, fora do menu principal mobile.

## Landing pública (2026-04-09)

- `/` é pública: visitantes veem a landing; usuário logado vai para `/inicio`.
- Landing segue estrutura Capivara Studio (hero, recursos, passos, FAQ, CTA) com paleta e tipografia Capi.

## Agenda em grade semanal (2026-04-09)

- Visualização padrão da agenda: semana (segunda → domingo).
- Grade horária 08h–20h com cards coloridos por status (agendado / concluído / faltou).
- Toque no slot vazio abre novo agendamento; toque no card abre detalhe abaixo.

## Frontend visual (2026-04-09)

- Paleta Capi mantida: areia `#F3EBE6`, cacau `#3A2A24`, terracota `#A34E40`, blush/gold para suporte.
- Cards e painéis usam `rounded-[1.35rem]`–`2rem`, borda suave e sombra leve (`shadow-card`) em vez de flat.
- Auth (login/cadastro) compartilham o mesmo painel flutuante com mascote circular e animação `login-float` / `login-rise`.
- Navegação desktop ativa em terracota sólida; mobile bottom nav permanece blush suave para contraste no glass.
- KPIs e resumo usam faixa superior em gradiente brand→gold como âncora visual discreta.

## Motion leve (2026-12-11)

- Animações só em CSS (`soft-rise`, `soft-scale`, `soft-pulse`, `hover-lift`, `cta-arrow`); sem lib de motion.
- Float do mascote desligado no mobile e com `prefers-reduced-motion`.
- Aplicado em landing, auth, banner do Início, KPIs, nav e botões.
