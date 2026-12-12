import Image from "next/image";
import { DashboardPreview } from "@/features/marketing/dashboard-preview";

/** Prévia do painel em celular, com a Capi apoiada no canto. */
export function HeroBrand() {
  return (
    <div className="relative mx-auto w-full max-w-[17.5rem] sm:max-w-[19rem] lg:ml-auto lg:mr-2 lg:max-w-[20rem]">
      <div className="relative mx-auto w-[min(100%,17.5rem)] overflow-hidden rounded-[2rem] border-[5px] border-ink-800 bg-ink-800 p-1.5 shadow-[0_28px_60px_rgba(58,42,36,0.22)] dark:border-ink-300">
        <div className="absolute top-2 left-1/2 z-10 h-1.5 w-16 -translate-x-1/2 rounded-full bg-ink-700/80 dark:bg-ink-200/40" />
        <div className="max-h-[28rem] overflow-hidden rounded-[1.45rem] bg-card">
          <DashboardPreview variant="phone" />
        </div>
      </div>

      <div className="pointer-events-none absolute -right-2 -bottom-3 z-20 h-24 w-24 sm:-right-4 sm:h-28 sm:w-28 lg:-right-6">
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
          sizes="112px"
          className="relative z-10 h-full w-full object-contain drop-shadow-[0_12px_24px_rgba(163,78,64,0.28)]"
        />
      </div>
    </div>
  );
}
