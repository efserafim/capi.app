"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  Home,
  Settings,
  Sparkles,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { NAV_ITEMS } from "@/lib/constants";
import { cn } from "@/lib/utils/cn";

const ICONS: Record<(typeof NAV_ITEMS)[number]["icon"], LucideIcon> = {
  home: Home,
  users: Users,
  calendar: CalendarDays,
  sparkles: Sparkles,
  wallet: Wallet,
  settings: Settings,
};

type NavItemsProps = {
  orientation?: "vertical" | "horizontal";
  onNavigate?: () => void;
};

export function NavItems({
  orientation = "vertical",
  onNavigate,
}: NavItemsProps) {
  const pathname = usePathname();

  return (
    <nav
      className={cn(
        orientation === "vertical"
          ? "flex flex-col gap-1.5"
          : "grid grid-cols-5 gap-0.5 md:gap-1",
      )}
      aria-label="Navegação principal"
    >
      {NAV_ITEMS.filter((item) =>
        orientation === "horizontal" ? item.href !== "/configuracoes" : true,
      ).map((item) => {
        const Icon = ICONS[item.icon];
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-2xl transition duration-200 active:scale-[0.97]",
              orientation === "vertical"
                ? "min-h-12 px-3 py-2.5 text-sm font-medium"
                : "min-h-[3.35rem] flex-col justify-center gap-1 px-1 py-1.5 text-[11px] font-semibold md:min-h-14 md:text-xs",
              active
                ? "bg-brand-100 text-ink-900 shadow-sm"
                : "text-ink-500 hover:bg-ink-900/5 hover:text-ink-800",
            )}
          >
            <Icon
              className={cn(
                "transition-transform duration-200",
                orientation === "vertical" ? "h-5 w-5" : "h-5 w-5 md:h-[22px] md:w-[22px]",
                active
                  ? "scale-110 stroke-[2.25] text-brand-800"
                  : "stroke-2",
              )}
            />
            <span
              className={
                orientation === "horizontal" ? "leading-none tracking-tight" : ""
              }
            >
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
