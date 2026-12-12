import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  Users,
  Wallet,
} from "lucide-react";
import { BrandLockup, Wordmark } from "@/components/brand/lion-mark";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { DashboardPreview } from "@/features/marketing/dashboard-preview";
import { HeroBrand } from "@/features/marketing/hero-brand";
import { LandingMotion } from "@/features/marketing/landing-motion";
import "@/features/marketing/landing-motion.css";

const NAV_LINKS = [
  { href: "#recursos", label: "Recursos" },
  { href: "#painel", label: "O painel" },
  { href: "#como-funciona", label: "Como funciona" },
  { href: "#duvidas", label: "Dúvidas" },
] as const;

const PANEL_POINTS = [
  "Próximos atendimentos",
  "Ocupação da agenda",
  "Faturamento por período",
] as const;

const FEATURES = [
  {
    icon: CalendarDays,
    title: "Agenda",
    description:
      "Veja a semana em grade, acompanhe confirmações e remarque com poucos toques.",
  },
  {
    icon: Users,
    title: "Pacientes",
    description:
      "Ficha, anamnese, evolução e histórico clínico organizados por pessoa.",
  },
  {
    icon: Wallet,
    title: "Financeiro",
    description:
      "Faturamento do dia, resumo do mês e exportação em CSV quando precisar.",
  },
] as const;

const STEPS = [
  {
    number: "01",
    title: "Crie sua conta",
    description: "Cadastro simples, uso individual e dados protegidos por conta.",
  },
  {
    number: "02",
    title: "Configure o estúdio",
    description: "Cadastre serviços, valores e o modelo de lembrete no WhatsApp.",
  },
  {
    number: "03",
    title: "Organize a rotina",
    description: "Agende, registre evoluções e acompanhe o caixa em um só lugar.",
  },
] as const;

const FAQS = [
  {
    question: "A Capi é para clínicas com várias profissionais?",
    answer:
      "Hoje a Capi foi feita para uso individual — ideal para quem cuida sozinha do estúdio e quer clareza no dia a dia.",
  },
  {
    question: "Consigo enviar lembretes pelo WhatsApp?",
    answer:
      "Sim. Você monta o texto do lembrete e envia manualmente pelo WhatsApp, direto da agenda ou do início.",
  },
  {
    question: "Meus dados ficam seguros?",
    answer:
      "Cada conta vê apenas os próprios registros. Fotos e assinaturas usam acesso controlado, e não colocamos dados sensíveis em links.",
  },
  {
    question: "Posso testar com dados de exemplo?",
    answer:
      "Sim. Nas configurações há uma opção para gerar pacientes, serviços e agendamentos de exemplo e explorar o fluxo.",
  },
] as const;

const CTA_PRIMARY =
  "lp-cta group/cta inline-flex h-11 min-h-11 items-center justify-center gap-1.5 rounded-full bg-brand-700 px-4 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(163,78,64,0.22)] transition hover:bg-brand-800";

const CTA_PRIMARY_LG =
  "lp-cta group/cta inline-flex h-12 min-h-12 items-center justify-center gap-2 rounded-full bg-brand-700 px-5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(163,78,64,0.22)] transition hover:bg-brand-800";

export function LandingPage() {
  return (
    <div className="min-h-dvh overflow-x-clip bg-surface text-ink-900">
      <LandingMotion />

      <header className="lp-header sticky top-0 z-40 border-b border-ink-100/70 bg-surface/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
          <Link href="/" className="shrink-0">
            <BrandLockup />
          </Link>

          <nav
            className="hidden items-center gap-7 md:flex"
            aria-label="Seções da página"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-ink-600 transition hover:text-ink-900"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-3">
            <ThemeToggle compact />
            <Link
              href="/login"
              className="inline-flex h-11 min-h-11 items-center px-2.5 text-sm font-semibold text-ink-700 transition hover:text-ink-900 sm:px-3"
            >
              Entrar
            </Link>
            <Link href="/cadastro" className={CTA_PRIMARY}>
              <span className="sm:hidden">Começar</span>
              <span className="hidden sm:inline">Começar agora</span>
              <ArrowUpRight className="cta-arrow h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="px-4 pt-4 sm:px-6 sm:pt-8 lg:px-8">
          {/* Sem overflow no card: overflow-x-clip força clip no Y e cria emenda no mascote */}
          <div className="mx-auto max-w-6xl rounded-[1.75rem] border border-brand-100/80 bg-gradient-to-br from-card via-brand-50 to-brand-100/70 text-ink-900 shadow-card sm:rounded-[2.5rem] dark:border-ink-200/60 dark:from-card dark:via-brand-50 dark:to-ink-50">
            <div className="grid items-center gap-8 px-5 py-7 sm:gap-10 sm:px-10 sm:py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:px-12 lg:py-16 xl:px-14">
              <div className="min-w-0">
                <p className="lp-hero-badge inline-flex items-center gap-2 rounded-full border border-brand-100 bg-card/70 px-3 py-1.5 text-[11px] font-medium tracking-[0.16em] text-ink-600 uppercase backdrop-blur-sm dark:border-ink-200 dark:bg-ink-50/80 dark:text-ink-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-700 dark:bg-brand-400" />
                  Gestão para estúdios de estética
                </p>

                <h1 className="lp-hero-title font-welcome mt-4 max-w-xl text-[2.15rem] leading-[1.05] font-semibold tracking-tight text-ink-900 sm:mt-6 sm:text-[3.6rem] lg:text-[4rem]">
                  Mais tempo para cuidar.
                </h1>

                <p className="lp-hero-sub mt-3 max-w-md text-[0.95rem] leading-relaxed text-ink-700 sm:mt-4 sm:text-lg dark:text-ink-500">
                  Organize agendamentos, fichas de pacientes e recebimentos em
                  um só lugar — com a calma da Capi.
                </p>

                <div className="lp-hero-ctas mt-6 flex flex-wrap gap-3 sm:mt-8">
                  <Link href="/cadastro" className={CTA_PRIMARY_LG}>
                    Começar agora
                    <ArrowUpRight className="cta-arrow h-4 w-4" aria-hidden />
                  </Link>
                  <a
                    href="#recursos"
                    className="lp-cta inline-flex h-12 min-h-12 items-center rounded-full border border-ink-200 bg-card/90 px-5 text-sm font-semibold text-ink-700 transition hover:bg-card dark:border-ink-300 dark:bg-ink-50/70 dark:text-ink-500"
                  >
                    Conhecer os recursos
                  </a>
                </div>
              </div>

              <div className="flex min-w-0 justify-center pb-6 lg:justify-end lg:pr-4 lg:pb-4">
                <HeroBrand />
              </div>
            </div>
          </div>
        </section>

        <section
          id="recursos"
          className="lp-reveal scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="mx-auto max-w-6xl">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-brand-700 uppercase">
              01 / Recursos
            </p>
            <h2 className="font-welcome mt-3 text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
              Tudo que seu estúdio precisa
            </h2>
            <p className="mt-3 max-w-xl text-base text-ink-600 dark:text-ink-500">
              Da marcação do horário ao fechamento do caixa.
            </p>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article
                    key={feature.title}
                    className="lp-reveal-child lp-feature-card rounded-[1.5rem] border border-ink-100/80 bg-card p-6 shadow-card"
                  >
                    <span className="lp-feature-icon inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-100 text-brand-800">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <h3 className="mt-5 text-lg font-semibold text-ink-900">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-600 dark:text-ink-500">
                      {feature.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section
          id="painel"
          className="lp-reveal scroll-mt-24 border-y border-ink-100/80 bg-ink-50 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
            <div className="lp-reveal-child">
              <p className="text-[11px] font-semibold tracking-[0.18em] text-brand-700 uppercase">
                02 / O painel
              </p>
              <h2 className="font-welcome mt-3 text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
                Seu estúdio, em uma só tela.
              </h2>
              <p className="mt-4 max-w-md text-base leading-relaxed text-ink-600 dark:text-ink-500">
                Em segundos você vê quem vem hoje, quais horários estão livres e
                quanto o estúdio faturou.
              </p>
              <ul className="mt-6 space-y-3">
                {PANEL_POINTS.map((point) => (
                  <li
                    key={point}
                    className="flex items-center gap-3 text-sm font-medium text-ink-800"
                  >
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-brand-800">
                      <Check className="h-4 w-4" aria-hidden />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            <div className="lp-reveal-child min-w-0 overflow-x-clip">
              <DashboardPreview animatePanel />
            </div>
          </div>
        </section>

        <section
          id="como-funciona"
          className="lp-reveal scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="mx-auto max-w-6xl">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-brand-700 uppercase">
              03 / Primeiros passos
            </p>
            <h2 className="font-welcome mt-3 text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
              Como funciona
            </h2>

            <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
              {STEPS.map((step) => (
                <article key={step.number} className="lp-reveal-child">
                  <p className="text-4xl font-light tracking-tight text-brand-600/80">
                    {step.number}
                  </p>
                  <h3 className="mt-4 text-lg font-semibold text-ink-900">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600 dark:text-ink-500">
                    {step.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="duvidas"
          className="lp-reveal scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div className="lp-reveal-child">
              <p className="text-[11px] font-semibold tracking-[0.18em] text-brand-700 uppercase">
                04 / Dúvidas
              </p>
              <h2 className="font-welcome mt-3 text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
                Perguntas frequentes
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-600 dark:text-ink-500">
                Respostas diretas para começar com tranquilidade.
              </p>
            </div>

            <div className="divide-y divide-ink-200/80">
              {FAQS.map((item) => (
                <div
                  key={item.question}
                  className="lp-reveal-child py-5 first:pt-0 last:pb-0"
                >
                  <h3 className="text-base font-semibold text-ink-900">
                    {item.question}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600 dark:text-ink-500">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-reveal px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 overflow-hidden rounded-[2rem] border border-brand-100 bg-gradient-to-br from-brand-50 to-brand-100 px-6 py-8 text-ink-900 shadow-card sm:flex-row sm:items-center sm:rounded-[2.25rem] sm:px-10 sm:py-10">
            <div className="lp-reveal-child">
              <h2 className="font-welcome text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
                Organize a rotina do seu estúdio
              </h2>
              <p className="mt-2 max-w-md text-sm text-ink-700 dark:text-ink-600">
                Pacientes, agenda e faturamento com o jeito Capi.
              </p>
            </div>
            <Link
              href="/cadastro"
              className={`${CTA_PRIMARY_LG} lp-reveal-child shrink-0`}
            >
              Começar agora
              <ArrowUpRight className="cta-arrow h-4 w-4" aria-hidden />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-ink-100/80 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Wordmark className="text-2xl" />
            <span className="text-[11px] font-medium tracking-[0.14em] text-ink-600 uppercase dark:text-ink-500">
              Gestão de Estética
            </span>
          </div>

          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-600 dark:text-ink-500">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="transition hover:text-ink-900"
              >
                {link.label}
              </a>
            ))}
            <Link href="/termos" className="transition hover:text-ink-900">
              Termos
            </Link>
            <Link href="/privacidade" className="transition hover:text-ink-900">
              Privacidade
            </Link>
            <Link href="/login" className="transition hover:text-ink-900">
              Entrar
            </Link>
          </nav>

          <p className="text-xs text-ink-600 dark:text-ink-500">
            © {new Date().getFullYear()} Capi
          </p>
        </div>
      </footer>
    </div>
  );
}
