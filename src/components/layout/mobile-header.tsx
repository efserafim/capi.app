"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { BrandLockup } from "@/components/brand/lion-mark";
import { NavItems } from "@/components/layout/nav-items";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";

type MobileHeaderProps = {
  userEmail?: string | null;
  fullName?: string | null;
  clinicName?: string | null;
  logoUrl?: string | null;
  isAdmin?: boolean;
};

export function MobileHeader({
  userEmail,
  fullName,
  clinicName,
  logoUrl,
}: MobileHeaderProps) {
  const [open, setOpen] = useState(false);
  const studioLabel = clinicName?.trim() || fullName || "Seu estúdio";

  return (
    <>
      <header className="glass-panel sticky top-0 z-40 flex h-14 items-center justify-between border-x-0 border-t-0 px-4 md:hidden">
        <Link href="/inicio" className="min-w-0">
          <BrandLockup />
        </Link>
        <div className="flex items-center gap-1">
          <ThemeToggle compact />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </header>

      {open ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-[var(--overlay)] backdrop-blur-[2px]"
            aria-label="Fechar menu"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 right-0 flex w-[min(100%,20rem)] flex-col border-l border-ink-200 bg-card p-4 shadow-card">
            <div className="mb-5 flex items-center justify-between">
              <BrandLockup />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Fechar"
                onClick={() => setOpen(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            <NavItems orientation="vertical" onNavigate={() => setOpen(false)} />
            <div className="mt-auto space-y-3 border-t border-ink-100 pt-4">
              <Link
                href="/configuracoes"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-2xl border border-ink-100 bg-ink-50 px-3 py-3"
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
                  <span className="block truncate font-display text-lg font-semibold text-ink-800">
                    {studioLabel}
                  </span>
                  <span className="block truncate text-xs text-ink-500">
                    {fullName && clinicName?.trim() ? fullName : userEmail}
                  </span>
                </span>
              </Link>
              <SignOutButton />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
