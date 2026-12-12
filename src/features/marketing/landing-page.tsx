import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, ChevronDown } from "lucide-react";
import { BrandLockup, Wordmark } from "@/components/brand/lion-mark";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { DashboardPreview } from "@/features/marketing/dashboard-preview";
import {
  AgendaMini,
  FinanceMini,
  PatientsMini,
} from "@/features/marketing/feature-minis";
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
    key: "agenda",
    title: "Agenda",
    description:
      "Veja a semana em grade, acompanhe confirmações e remarque com poucos toques.",
    Mini: AgendaMini,
    featured: true,
  },
  {
    key: "pacientes",
    title: "Pacientes",
    description:
      "Ficha, anamnese, evolução e histórico clínico organizados por pessoa.",
    Mini: PatientsMini,
    featured: false,
  },
  {
    key: "financeiro",
    title: "Financeiro",
    description:
      "Faturamento do dia, resumo do mês e exportação em CSV quando precisar.",
    Mini: FinanceMini,
    featured: false,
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

const CTA_ON_BAND =
  "lp-cta group/cta inline-flex h-12 min-h-12 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-[#6b3229] shadow-[0_10px_24px_rgba(0,0,0,0.18)] transition hover:bg-[#faf6f3]";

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
          <div className="lp-card mx-auto max-w-6xl rounded-[var(--lp-radius-lg)] border border-brand-100/80 bg-gradient-to-br from-card via-brand-50 to-brand-100/70 text-ink-900 sm:rounded-[2.5rem] dark:border-ink-200/60 dark:from-card dark:via-brand-50 dark:to-ink-50">
            <div className="grid items-center gap-8 px-5 py-7 sm:gap-10 sm:px-10 sm:py-14 lg:grid-cols-[1.12fr_0.88fr] lg:gap-10 lg:px-12 lg:py-16 xl:px-14">
              <div className="min-w-0">
                <p className="lp-hero-badge inline-flex items-center gap-2 rounded-full border border-brand-100 bg-card/70 px-3 py-1.5 text-[11px] font-medium tracking-[0.16em] text-ink-600 uppercase backdrop-blur-sm dark:border-ink-200 dark:bg-ink-50/80 dark:text-ink-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-700 dark:bg-brand-400" />
                  Gestão para estúdios de estética
                </p>

                <h1 className="lp-hero-title font-welcome mt-4 max-w-[11.5ch] text-[2.35rem] leading-[1.08] font-semibold tracking-tight text-balance text-ink-900 sm:mt-6 sm:max-w-[10.5ch] sm:text-[3.35rem] lg:max-w-[11ch] lg:text-[3.75rem]">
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

              <div className="flex min-w-0 justify-center pb-6 lg:justify-end lg:pr-2 lg:pb-4">
                <HeroBrand />
              </div>
            </div>
          </div>
        </section>

        <section
          id="recursos"
          className="lp-reveal lp-section scroll-mt-24 px-4 sm:px-6 lg:px-8"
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

            <div className="mt-10 grid gap-4 md:grid-cols-2 md:grid-rows-2">
              {FEATURES.map((feature) => {
                const Mini = feature.Mini;
                return (
                  <article
                    key={feature.key}
                    className={
                      feature.featured
                        ? "lp-reveal-child lp-feature-card lp-card flex flex-col border border-ink-100/80 bg-card p-5 sm:p-6 md:row-span-2"
                        : "lp-reveal-child lp-feature-card lp-card flex flex-col border border-ink-100/80 bg-card p-5 sm:p-6"
                    }
                  >
                    <Mini />
                    <h3 className="mt-5 text-lg font-semibold text-ink-900">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-600 dark:text-ink-500">
                      {feature.description}
                    </p>
                    {feature.featured && (
                      <div className="mt-auto hidden pt-6 md:block" aria-hidden>
                        <div className="rounded-[var(--lp-radius-sm)] border border-dashed border-brand-200/80 bg-brand-50/60 p-3 dark:bg-brand-50/40">
                          <div className="flex gap-2">
                            {["10:00", "11:30", "14:00"].map((time) => (
                              <span
                                key={time}
                                className="inline-flex flex-1 items-center justify-center rounded-lg bg-card py-2 text-[10px] font-semibold text-ink-700 shadow-sm"
                              >
                                {time}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section
          id="painel"
          className="lp-reveal lp-section lp-section-alt scroll-mt-24 border-y border-ink-100/80 px-4 sm:px-6 lg:px-8"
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
          className="lp-reveal lp-section scroll-mt-24 px-4 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-6xl">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-brand-700 uppercase">
              03 / Primeiros passos
            </p>
            <h2 className="font-welcome mt-3 text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
              Como funciona
            </h2>

            <ol className="lp-steps mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
              {STEPS.map((step) => (
                <li
                  key={step.number}
                  className="lp-reveal-child relative z-[1] flex gap-4 md:flex-col md:gap-0"
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-brand-200 bg-surface text-sm font-semibold text-brand-800 md:mb-5">
                    {step.number}
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold text-ink-900">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-600 dark:text-ink-500">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section
          id="duvidas"
          className="lp-reveal lp-section lp-section-alt scroll-mt-24 border-y border-ink-100/80 px-4 sm:px-6 lg:px-8"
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

            <div className="space-y-2">
              {FAQS.map((item) => (
                <details
                  key={item.question}
                  className="lp-reveal-child lp-faq lp-card group border border-ink-100/80 bg-card px-4 py-1 open:shadow-[var(--lp-shadow)]"
                >
                  <summary className="flex cursor-pointer items-center justify-between gap-3 py-3.5 text-left text-base font-semibold text-ink-900">
                    <span>{item.question}</span>
                    <ChevronDown
                      className="lp-faq-chevron h-5 w-5 shrink-0 text-brand-700"
                      aria-hidden
                    />
                  </summary>
                  <p className="border-t border-ink-100/80 pb-4 pt-3 text-sm leading-relaxed text-ink-600 dark:border-ink-200 dark:text-ink-500">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-reveal px-4 py-[var(--lp-section-y)] sm:px-6 lg:px-8">
          <div className="lp-cta-band relative mx-auto flex max-w-6xl flex-col overflow-hidden rounded-[var(--lp-radius-lg)] px-6 py-10 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:px-10 sm:py-12 sm:pr-40">
            <div className="lp-reveal-child relative z-[1] max-w-xl">
              <h2 className="font-welcome text-3xl font-semibold tracking-tight text-[var(--lp-band-text)] sm:text-4xl">
                Organize a rotina do seu estúdio
              </h2>
              <p className="mt-2 max-w-md text-sm text-[var(--lp-band-muted)]">
                Pacientes, agenda e faturamento com o jeito Capi.
              </p>
              <Link
                href="/cadastro"
                className={`${CTA_ON_BAND} mt-6 inline-flex`}
              >
                Começar agora
                <ArrowUpRight className="cta-arrow h-4 w-4" aria-hidden />
              </Link>
            </div>

            <div className="pointer-events-none absolute -right-2 -bottom-3 z-0 h-36 w-36 sm:-right-1 sm:bottom-0 sm:h-44 sm:w-44 lg:right-4 lg:h-48 lg:w-48">
              <Image
                src="/brand/capi-wave-cutout.png"
                alt=""
                width={220}
                height={220}
                className="h-full w-full object-contain drop-shadow-[0_16px_32px_rgba(0,0,0,0.28)]"
              />
            </div>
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
