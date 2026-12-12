import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLockup } from "@/components/brand/lion-mark";

export function LegalDoc({
  title,
  updatedAt,
  children,
}: {
  title: string;
  updatedAt: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-surface text-ink-900">
      <header className="border-b border-ink-100/80 bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/">
            <BrandLockup />
          </Link>
          <Link
            href="/"
            className="text-sm font-semibold text-brand-800 underline-offset-4 hover:underline"
          >
            Voltar ao site
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <p className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-semibold tracking-[0.12em] text-amber-900 uppercase dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
          Rascunho para revisão jurídica
        </p>
        <h1 className="font-welcome mt-4 text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
          {title}
        </h1>
        <p className="mt-3 text-sm text-ink-600">
          Última atualização: {updatedAt}. Este texto é um rascunho operacional e
          precisa de revisão jurídica antes de uso definitivo.
        </p>
        <div className="prose-legal mt-10 space-y-8 text-sm leading-relaxed text-ink-700">
          {children}
        </div>
      </main>
    </div>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold tracking-tight text-ink-900">
        {title}
      </h2>
      {children}
    </section>
  );
}
