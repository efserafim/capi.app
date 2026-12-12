import Link from "next/link";
import { CircleHelp } from "lucide-react";
import { BrandLockup } from "@/components/brand/lion-mark";
import { NavItems } from "@/components/layout/nav-items";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { ThemeToggle } from "@/components/layout/theme-toggle";

type SidebarProps = {
  userEmail?: string | null;
  fullName?: string | null;
  clinicName?: string | null;
  logoUrl?: string | null;
  isAdmin?: boolean;
};

export function Sidebar({
  userEmail,
  fullName,
  clinicName,
  logoUrl,
}: SidebarProps) {
  const studioLabel = clinicName?.trim() || fullName || "Seu estúdio";

  return (
    <aside className="glass-panel sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-y-0 border-l-0 px-4 py-5 lg:flex xl:w-72">
      <Link href="/inicio" className="mb-7 px-1">
        <BrandLockup withMark />
      </Link>

      <div className="flex-1 overflow-y-auto pr-1">
        <p className="mb-2 px-3 text-[11px] font-semibold tracking-[0.16em] text-ink-400 uppercase">
          Espaço de trabalho
        </p>
        <NavItems orientation="vertical" />
      </div>

      <div className="mt-4 space-y-3 border-t border-ink-100/80 pt-4">
        <ThemeToggle />
        <Link
          href="/ajuda"
          className="flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm font-medium text-ink-500 transition hover:bg-ink-900/5 hover:text-ink-800"
        >
          <CircleHelp className="h-5 w-5" />
          Central de ajuda
        </Link>

        <Link
          href="/configuracoes"
          className="flex items-center gap-3 rounded-2xl border border-ink-100 bg-gradient-to-br from-card to-ink-50 px-3.5 py-3 transition hover:border-brand-200"
        >
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt=""
              className="h-10 w-10 shrink-0 rounded-xl border border-ink-100 object-cover bg-card"
            />
          ) : (
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-sm font-semibold text-brand-800">
              {studioLabel.slice(0, 1).toUpperCase()}
            </span>
          )}
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-ink-800">
              {studioLabel}
            </span>
            <span className="block truncate text-xs text-ink-500">
              {fullName && clinicName?.trim() ? fullName : userEmail}
            </span>
          </span>
        </Link>
        <SignOutButton />
      </div>
    </aside>
  );
}
