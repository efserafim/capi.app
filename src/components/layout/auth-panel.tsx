import Image from "next/image";
import type { ReactNode } from "react";
import { Wordmark } from "@/components/brand/lion-mark";

export function AuthPanel({
  children,
  description = "Pacientes, agenda e faturamento em um só lugar.",
}: {
  children: ReactNode;
  description?: string;
}) {
  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-surface px-4 py-10">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(163,78,64,0.18) 1px, transparent 0)",
          backgroundSize: "22px 22px",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-10 h-72 w-72 -translate-x-1/2 rounded-full bg-brand-700/12 blur-3xl"
      />

      <div className="login-rise relative w-full max-w-[26rem]">
        <div className="relative pt-20 sm:pt-24">
          <div className="login-float absolute left-1/2 top-0 z-20 -translate-x-1/2">
            <div className="relative h-40 w-40 sm:h-44 sm:w-44">
              <div
                aria-hidden
                className="absolute -inset-1 rounded-full bg-gradient-to-br from-brand-100 via-brand-700 to-gold-400 p-[3px]"
              >
                <div className="h-full w-full rounded-full bg-surface" />
              </div>
              <div className="absolute inset-[3px] overflow-hidden rounded-full bg-card shadow-[0_18px_40px_rgba(58,42,36,0.18)] ring-4 ring-card">
                <Image
                  src="/brand/capi-login.jpg"
                  alt="Capivara da Capi fazendo joinha"
                  fill
                  priority
                  sizes="176px"
                  className="object-cover object-center"
                />
              </div>
            </div>
          </div>

          <section className="rounded-[2rem] border border-card/80 bg-card/90 px-6 pb-7 pt-24 shadow-[0_30px_80px_rgba(58,42,36,0.12)] backdrop-blur-xl sm:px-8 sm:pb-8 sm:pt-28">
            <div className="mb-6 text-center">
              <Wordmark className="text-[2.6rem] tracking-[-0.045em]" />
              <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-400">
                Gestão de Estética
              </p>
              <p className="mx-auto mt-4 max-w-[16rem] text-sm leading-relaxed text-ink-500">
                {description}
              </p>
            </div>
            {children}
          </section>
        </div>
      </div>
    </div>
  );
}
