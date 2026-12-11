import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";

type WelcomeBannerProps = {
  firstName: string;
  todayLabel: string;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  clinicName?: string | null;
};

export function WelcomeBanner({
  firstName,
  todayLabel,
  logoUrl,
  bannerUrl,
  clinicName,
}: WelcomeBannerProps) {
  const avatarAlt = clinicName?.trim()
    ? `Logo de ${clinicName.trim()}`
    : "Logo do estúdio";

  return (
    <section className="animate-soft-rise relative overflow-hidden rounded-[2rem] border border-brand-100/80 bg-brand-50 text-ink-900 shadow-[0_20px_50px_rgba(163,78,64,0.08)]">
      {bannerUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={bannerUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center opacity-40"
        />
      ) : (
        <Image
          src="/brand/welcome-studio.jpg"
          alt=""
          fill
          sizes="(max-width: 1024px) 100vw, 960px"
          className="object-cover object-center opacity-35"
        />
      )}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-r from-brand-50/95 via-brand-100/88 to-brand-100/55"
      />

      <div className="relative flex items-center gap-3 px-5 py-5 sm:gap-6 sm:px-7 sm:py-7 lg:px-8">
        <div className="relative z-10 min-w-0 flex-1">
          <p className="animate-soft-rise animate-delay-1 inline-flex max-w-full items-center gap-2 truncate rounded-full border border-brand-200/70 bg-card/70 px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-brand-800 uppercase backdrop-blur-sm sm:text-[11px]">
            <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="truncate">{todayLabel}</span>
          </p>

          <h1 className="animate-soft-rise animate-delay-2 font-welcome mt-4 text-[2.1rem] leading-[1.05] font-semibold tracking-tight text-ink-900 sm:mt-5 sm:text-[3rem]">
            Olá, {firstName}!
          </h1>

          <p className="animate-soft-rise animate-delay-3 mt-2 max-w-[16rem] text-sm leading-relaxed text-ink-600 sm:mt-3 sm:max-w-sm sm:text-[15px]">
            Veja o que está acontecendo no seu estúdio hoje.
          </p>

          <Link
            href="/agenda"
            className="group/cta animate-soft-rise animate-delay-4 mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-brand-700 px-4 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(163,78,64,0.22)] transition hover:bg-brand-800 sm:mt-6 sm:px-5"
          >
            Ver agenda de hoje
            <ArrowRight className="cta-arrow h-4 w-4" aria-hidden />
          </Link>
        </div>

        <div className="login-float relative h-28 w-28 shrink-0 sm:h-44 sm:w-44 lg:h-52 lg:w-52">
          <div
            aria-hidden
            className="absolute -inset-2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.7)_0%,transparent_72%)]"
          />
          <div className="relative h-full w-full overflow-hidden rounded-full bg-card shadow-[0_18px_40px_rgba(163,78,64,0.16)] ring-4 ring-card/80">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoUrl}
                alt={avatarAlt}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <Image
                src="/brand/capi-coffee.jpg"
                alt="Capivara da Capi tomando café"
                fill
                priority
                sizes="(max-width: 640px) 112px, 208px"
                className="scale-110 object-cover object-center"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
