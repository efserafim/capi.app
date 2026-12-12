import Image from "next/image";
import { Bell, CalendarCheck } from "lucide-react";
import { DashboardPreview } from "@/features/marketing/dashboard-preview";

/** Prévia do painel em celular, com a Capi ao lado (fora da tela da agenda). */
export function HeroBrand() {
  return (
    <div className="relative mx-auto w-full max-w-[20rem] sm:max-w-[21.5rem] lg:ml-auto lg:max-w-[23rem]">
      <div className="relative mx-auto w-[min(100%,17.5rem)] pb-10 pr-10 sm:w-[min(100%,18.5rem)] sm:pb-12 sm:pr-12">
        <div className="lp-phone-stage relative">
          <div className="relative rounded-[var(--lp-radius-phone)] border-[5px] border-ink-800 bg-ink-800 p-[5px] shadow-[var(--lp-shadow-phone)] dark:border-ink-300">
            <div className="relative aspect-[9/17] max-h-[28rem] overflow-hidden rounded-[calc(var(--lp-radius-phone)-0.45rem)] bg-card sm:max-h-[30rem]">
              <DashboardPreview variant="phone" />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-surface via-surface/65 to-transparent"
              />
            </div>
          </div>

          <div
            aria-hidden
            className="lp-float-chip lp-float-chip-a absolute -left-8 top-14 z-20 hidden max-w-[9.5rem] rounded-[var(--lp-radius-sm)] border border-ink-100/90 bg-card px-3 py-2.5 shadow-[var(--lp-shadow-chip)] md:block lg:-left-12"
          >
            <div className="flex items-start gap-2">
              <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-800">
                <CalendarCheck className="h-3.5 w-3.5" />
              </span>
              <div>
                <p className="text-[11px] font-semibold text-ink-900">
                  Agendamento confirmado
                </p>
                <p className="mt-0.5 text-[10px] text-ink-500">Hoje · 14:00</p>
              </div>
            </div>
          </div>

          <div
            aria-hidden
            className="lp-float-chip lp-float-chip-b absolute -right-1 top-[38%] z-20 hidden max-w-[10rem] rounded-[var(--lp-radius-sm)] border border-ink-100/90 bg-card px-3 py-2.5 shadow-[var(--lp-shadow-chip)] md:block lg:-right-3"
          >
            <div className="flex items-start gap-2">
              <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-800">
                <Bell className="h-3.5 w-3.5" />
              </span>
              <div>
                <p className="text-[11px] font-semibold text-ink-900">
                  Lembrete pronto para enviar
                </p>
                <p className="mt-0.5 text-[10px] text-ink-500">WhatsApp</p>
              </div>
            </div>
          </div>
        </div>

        {/* Fora da tela do app — só encosta na moldura, sem cobrir a agenda */}
        <div className="lp-mascot pointer-events-auto absolute -right-1 -bottom-1 z-30 h-[5.25rem] w-[5.25rem] sm:right-0 sm:-bottom-2 sm:h-[5.75rem] sm:w-[5.75rem]">
          <div className="lp-mascot-tilt relative h-full w-full">
            <div
              aria-hidden
              className="absolute inset-[10%] rounded-full bg-[radial-gradient(circle,rgba(255,244,220,0.95)_0%,rgba(240,213,206,0.4)_42%,transparent_72%)] blur-md"
            />
            <Image
              src="/brand/capi-wave-cutout.png"
              alt="Capi acenando"
              width={160}
              height={160}
              priority
              sizes="96px"
              className="relative z-10 h-full w-full object-contain drop-shadow-[0_12px_24px_rgba(163,78,64,0.28)]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
