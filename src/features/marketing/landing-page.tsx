import Image from "next/image";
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

export function LandingPage() {
  return (
    <div className="min-h-dvh bg-surface text-ink-900">
      <header className="sticky top-0 z-40 border-b border-ink-100/70 bg-surface/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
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
                className="text-sm font-medium text-ink-500 transition hover:text-ink-900"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle compact />
            <Link
              href="/login"
              className="hidden h-11 items-center px-3 text-sm font-semibold text-ink-700 transition hover:text-ink-900 sm:inline-flex"
            >
              Entrar
            </Link>
            <Link
              href="/cadastro"
              className="group/cta inline-flex h-11 items-center gap-1.5 rounded-full bg-brand-100 px-4 text-sm font-semibold text-ink-800 shadow-sm transition hover:bg-brand-50"
            >
              Começar agora
              <ArrowUpRight className="cta-arrow h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
          <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-brand-100/80 bg-gradient-to-br from-card via-brand-50 to-brand-100/70 text-ink-900 shadow-card sm:rounded-[2.5rem] dark:border-ink-200/60 dark:from-card dark:via-brand-50 dark:to-ink-50">
            <div className="grid items-center gap-8 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10 lg:px-14 lg:py-16">
              <div className="min-w-0">
                <p className="animate-soft-rise inline-flex items-center gap-2 rounded-full border border-brand-100 bg-card/70 px-3 py-1.5 text-[11px] font-medium tracking-[0.16em] text-ink-500 uppercase backdrop-blur-sm dark:border-ink-200 dark:bg-ink-50/80">
                  <span className="animate-soft-pulse h-1.5 w-1.5 rounded-full bg-brand-200 dark:bg-brand-400" />
                  Gestão para estúdios de estética
                </p>

                <h1 className="animate-soft-rise animate-delay-1 font-welcome mt-6 max-w-xl text-[2.6rem] leading-[1.05] font-semibold tracking-tight text-ink-800 sm:text-[3.6rem] lg:text-[4rem]">
                  Mais tempo para cuidar.
                </h1>

                <p className="animate-soft-rise animate-delay-2 mt-4 max-w-md text-base leading-relaxed text-ink-400 sm:text-lg">
                  Organize agendamentos, fichas de pacientes e recebimentos em
                  um só lugar — com a calma da Capi.
                </p>

                <div className="animate-soft-rise animate-delay-3 mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/cadastro"
                    className="group/cta inline-flex h-12 items-center gap-2 rounded-full bg-brand-100 px-5 text-sm font-semibold text-ink-800 shadow-sm transition hover:bg-brand-50 dark:bg-brand-200 dark:text-ink-900 dark:hover:bg-brand-100"
                  >
                    Começar agora
                    <ArrowUpRight className="cta-arrow h-4 w-4" aria-hidden />
                  </Link>
                  <a
                    href="#recursos"
                    className="inline-flex h-12 items-center rounded-full border border-ink-200 bg-card/80 px-5 text-sm font-medium text-ink-600 transition hover:bg-card dark:border-ink-300 dark:bg-ink-50/70 dark:text-ink-500"
                  >
                    Conhecer os recursos
                  </a>
                </div>
              </div>

              <div className="animate-soft-scale animate-delay-2 relative mx-auto flex w-full max-w-sm flex-col items-center lg:max-w-none">
                <div className="login-float relative flex h-56 w-56 items-center justify-center sm:h-72 sm:w-72 lg:h-80 lg:w-80">
                  <div
                    aria-hidden
                    className="absolute -inset-5 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--brand-100)_50%,transparent)_0%,transparent_72%)] dark:bg-[radial-gradient(circle,rgba(240,213,206,0.12)_0%,transparent_70%)]"
                  />
                  <Image
                    src="/brand/capi-estetico.jpg"
                    alt="Capivara da Capi relaxando em procedimento estético"
                    width={320}
                    height={320}
                    priority
                    sizes="(max-width: 640px) 224px, 320px"
                    className="relative z-10 h-full w-full rounded-full object-cover object-[center_20%] shadow-card ring-[5px] ring-brand-100 dark:ring-brand-200/40"
                  />
                </div>

                <p className="mt-5 text-center text-[11px] font-medium tracking-[0.18em] text-ink-400 uppercase">
                  Um lembrete para ir com calma
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="recursos" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-brand-700 uppercase">
              01 / Recursos
            </p>
            <h2 className="font-welcome mt-3 text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
              Tudo que seu estúdio precisa
            </h2>
            <p className="mt-3 max-w-xl text-base text-ink-500">
              Da marcação do horário ao fechamento do caixa.
            </p>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {FEATURES.map((feature, index) => {
                const Icon = feature.icon;
                const delayClass =
                  index === 0
                    ? "animate-delay-1"
                    : index === 1
                      ? "animate-delay-2"
                      : "animate-delay-3";
                return (
                  <article
                    key={feature.title}
                    className={`hover-lift animate-soft-rise ${delayClass} rounded-[1.5rem] border border-ink-100/80 bg-card p-6 shadow-card`}
                  >
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-100 text-brand-800">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <h3 className="mt-5 text-lg font-semibold text-ink-900">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-500">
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
          className="scroll-mt-24 border-y border-ink-100/80 bg-ink-50 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] text-brand-700 uppercase">
                02 / O painel
              </p>
              <h2 className="font-welcome mt-3 text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
                Seu estúdio, em uma só tela.
              </h2>
              <p className="mt-4 max-w-md text-base leading-relaxed text-ink-500">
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

            <DashboardPreview />
          </div>
        </section>

        <section
          id="como-funciona"
          className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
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
                <article key={step.number}>
                  <p className="text-4xl font-light tracking-tight text-brand-600/80">
                    {step.number}
                  </p>
                  <h3 className="mt-4 text-lg font-semibold text-ink-900">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">
                    {step.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="duvidas" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] text-brand-700 uppercase">
                04 / Dúvidas
              </p>
              <h2 className="font-welcome mt-3 text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
                Perguntas frequentes
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-500">
                Respostas diretas para começar com tranquilidade.
              </p>
            </div>

            <div className="divide-y divide-ink-200/80">
              {FAQS.map((item) => (
                <div key={item.question} className="py-5 first:pt-0 last:pb-0">
                  <h3 className="text-base font-semibold text-ink-900">
                    {item.question}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 overflow-hidden rounded-[2rem] border border-brand-100 bg-gradient-to-br from-brand-50 to-brand-100 px-6 py-8 text-ink-900 shadow-card sm:flex-row sm:items-center sm:rounded-[2.25rem] sm:px-10 sm:py-10">
            <div>
              <h2 className="font-welcome text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
                Organize a rotina do seu estúdio
              </h2>
              <p className="mt-2 max-w-md text-sm text-ink-600">
                Pacientes, agenda e faturamento com o jeito Capi.
              </p>
            </div>
            <Link
              href="/cadastro"
              className="group/cta inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-card px-5 text-sm font-semibold text-ink-800 shadow-sm transition hover:bg-ink-50"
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
            <span className="text-[11px] font-medium tracking-[0.14em] text-ink-400 uppercase">
              Gestão de Estética
            </span>
          </div>

          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-500">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="transition hover:text-ink-800"
              >
                {link.label}
              </a>
            ))}
            <Link href="/login" className="transition hover:text-ink-800">
              Entrar
            </Link>
          </nav>

          <p className="text-xs text-ink-400">© {new Date().getFullYear()} Capi</p>
        </div>
      </footer>
    </div>
  );
}
