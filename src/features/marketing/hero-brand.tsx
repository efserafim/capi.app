import Image from "next/image";
import { Bell, CalendarCheck } from "lucide-react";
import { DashboardPreview } from "@/features/marketing/dashboard-preview";

/** Prévia do painel em celular, com a Capi apoiada no canto. */
export function HeroBrand() {
  return (
    <div className="relative mx-auto w-full max-w-[20rem] sm:max-w-[21rem] lg:ml-auto lg:max-w-[22rem]">
      {/* Padding reserva espaço do mascote/chips — sem overflow no ancestral (evita emenda) */}
      <div className="relative mx-auto w-[min(100%,17.5rem)] pb-8 pr-6 sm:w-[min(100%,18.5rem)] sm:pb-10 sm:pr-8">
        <div className="lp-phone-stage relative">
          {/* Proporção de celular (~9:17): o conteúdo continua intacto, só é recortado */}
          <div className="relative rounded-[2rem] border-[5px] border-ink-800 bg-ink-800 p-[5px] shadow-[0_28px_60px_rgba(58,42,36,0.22)] dark:border-ink-300">
            <div className="relative aspect-[9/17] max-h-[28rem] overflow-hidden rounded-[1.55rem] bg-card sm:max-h-[30rem]">
              <DashboardPreview variant="phone" />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-surface via-surface/70 to-transparent"
              />
            </div>
          </div>

          <div
            aria-hidden
            className="lp-float-chip lp-float-chip-a absolute -left-8 top-16 z-20 hidden max-w-[9.5rem] rounded-2xl border border-ink-100/90 bg-card px-3 py-2.5 shadow-[0_12px_28px_rgba(58,42,36,0.12)] md:block lg:-left-12"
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
            className="lp-float-chip lp-float-chip-b absolute -right-2 top-[42%] z-20 hidden max-w-[10rem] rounded-2xl border border-ink-100/90 bg-card px-3 py-2.5 shadow-[0_12px_28px_rgba(58,42,36,0.12)] md:block lg:-right-4"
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

        <div className="lp-mascot pointer-events-auto absolute right-0 bottom-0 z-30 h-[5.5rem] w-[5.5rem] sm:h-24 sm:w-24">
          <div className="lp-mascot-tilt relative h-full w-full">
            <div
              aria-hidden
              className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle,rgba(255,244,220,0.95)_0%,rgba(240,213,206,0.45)_42%,transparent_72%)] blur-md"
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
