import Image from "next/image";

/** Capivara na lateral, com a palavra capi. embaixo. */
export function HeroBrand() {
  return (
    <div className="flex w-full max-w-sm flex-col items-center lg:ml-auto lg:items-end">
      <div className="relative flex h-52 w-52 items-center justify-center sm:h-64 sm:w-64 lg:h-72 lg:w-72">
        <div
          aria-hidden
          className="absolute inset-[6%] rounded-full bg-[radial-gradient(circle,rgba(255,244,220,0.95)_0%,rgba(240,213,206,0.5)_40%,transparent_70%)] blur-md dark:bg-[radial-gradient(circle,rgba(196,106,90,0.32)_0%,rgba(240,213,206,0.12)_45%,transparent_72%)]"
        />
        <Image
          src="/brand/capi-wave-cutout.png"
          alt="Capivara da Capi acenando"
          width={320}
          height={320}
          priority
          sizes="(max-width: 640px) 208px, 288px"
          className="relative z-10 h-full w-full object-contain drop-shadow-[0_16px_36px_rgba(163,78,64,0.24)]"
        />
      </div>

      <p className="mt-3 text-center text-[clamp(2.4rem,8vw,3.5rem)] leading-none font-semibold tracking-[-0.05em] text-ink-800 lg:text-right">
        capi
        <span className="text-brand-600">.</span>
      </p>
    </div>
  );
}
