import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLockup } from "@/components/brand/lion-mark";
import { ThemeToggle } from "@/components/layout/theme-toggle";

type AuthSplitShellProps = {
  eyebrow?: string;
  title: string;
  description: string;
  children: ReactNode;
  panelImage?: string;
  panelAlt?: string;
};

export function AuthSplitShell({
  eyebrow = "Acesso ao estúdio",
  title,
  description,
  children,
  panelImage = "/brand/capi-estetico.jpg",
  panelAlt = "Capivara da Capi relaxando em procedimento estético",
}: AuthSplitShellProps) {
  return (
    <div className="grid min-h-dvh bg-surface lg:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)]">
      <div className="relative flex flex-col px-5 py-6 sm:px-8 sm:py-8 lg:px-12 lg:py-10">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="w-fit">
            <BrandLockup withMark />
          </Link>
          <ThemeToggle compact />
        </div>

        <div className="login-rise mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-brand-700 uppercase">
            {eyebrow}
          </p>
          <h1 className="font-welcome mt-3 text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-500 sm:text-base">
            {description}
          </p>
          <div className="mt-8">{children}</div>
        </div>

        <Link
          href="/"
          className="mt-auto inline-flex w-fit items-center text-sm font-medium text-ink-500 transition hover:text-ink-800"
        >
          ← Voltar para o site
        </Link>
      </div>

      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-50 via-brand-100 to-brand-200 text-ink-900 lg:flex lg:flex-col lg:items-center lg:justify-center lg:px-10 lg:py-12 dark:from-ink-50 dark:via-card dark:to-brand-50">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-40 dark:opacity-25"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(163,78,64,0.16) 1px, transparent 0)",
            backgroundSize: "18px 18px",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 top-16 h-64 w-64 rounded-full bg-card/50 blur-3xl dark:bg-brand-200/20"
        />

        <div className="animate-soft-fade relative flex max-w-sm flex-col items-center text-center">
          <div className="login-float relative flex h-56 w-56 items-center justify-center xl:h-64 xl:w-64">
            <div
              aria-hidden
              className="absolute -inset-3 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--card)_70%,transparent)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(240,213,206,0.1)_0%,transparent_70%)]"
            />
            <Image
              src={panelImage}
              alt={panelAlt}
              width={256}
              height={256}
              priority
              sizes="256px"
              className="relative z-10 h-full w-full rounded-full object-cover object-center shadow-[0_24px_60px_rgba(163,78,64,0.18)] ring-4 ring-card/80 dark:ring-brand-200/40"
            />
          </div>
          <p className="font-welcome mt-8 text-3xl font-semibold tracking-tight text-ink-900 xl:text-4xl">
            Mais tempo para cuidar.
          </p>
          <p className="mt-3 text-[11px] font-semibold tracking-[0.18em] text-brand-800 uppercase">
            Capi / Gestão de Estética
          </p>
        </div>
      </aside>
    </div>
  );
}
