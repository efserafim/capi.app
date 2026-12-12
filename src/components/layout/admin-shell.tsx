"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { LayoutDashboard, Users } from "lucide-react";
import { Wordmark } from "@/components/brand/lion-mark";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { cn } from "@/lib/utils/cn";

const ADMIN_NAV = [
  { href: "/admin", label: "Contas", icon: Users, exact: true },
  { href: "/admin/visao-geral", label: "Visão geral", icon: LayoutDashboard },
] as const;

type AdminShellProps = {
  children: ReactNode;
  userEmail?: string | null;
};

export function AdminShell({ children, userEmail }: AdminShellProps) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-dvh bg-surface">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-ink-200 bg-[#1a1412] text-ink-50 lg:flex xl:w-72">
        <div className="border-b border-white/10 px-5 py-5">
          <Link href="/admin" className="block">
            <Wordmark className="text-[1.7rem] text-white" />
            <p className="mt-1 text-[11px] font-semibold tracking-[0.18em] text-[#e3b2a6] uppercase">
              Administração do site
            </p>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              "exact" in item && item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition",
                  active
                    ? "bg-white/10 text-white"
                    : "text-white/65 hover:bg-white/5 hover:text-white",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-white/10 px-4 py-4">
          <div className="rounded-xl bg-white/5 px-3 py-3">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-white/45 uppercase">
              Operador do site
            </p>
            <p className="mt-1 truncate text-sm font-medium text-white">
              {userEmail || "Admin"}
            </p>
          </div>
          <ThemeToggle />
          <SignOutButton />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-ink-200 bg-card px-4 lg:hidden">
          <div>
            <Wordmark className="text-[1.4rem]" />
            <p className="text-[10px] font-semibold tracking-[0.16em] text-ink-400 uppercase">
              Administração do site
            </p>
          </div>
          <ThemeToggle compact />
        </header>

        <div className="app-scroll-x flex gap-2 border-b border-ink-100 px-4 py-2 lg:hidden">
          {ADMIN_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "inline-flex h-11 shrink-0 items-center rounded-full border px-3.5 text-sm font-medium",
                pathname === item.href ||
                  (!("exact" in item) && pathname.startsWith(item.href))
                  ? "border-brand-200 bg-brand-100 text-ink-900"
                  : "border-ink-200 bg-card text-ink-700",
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6 md:px-8 lg:px-8">
          <div className="mx-auto w-full max-w-6xl xl:max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
