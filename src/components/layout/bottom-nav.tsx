"use client";

import { NavItems } from "@/components/layout/nav-items";

export function BottomNav() {
  return (
    <div className="glass-panel animate-soft-rise fixed inset-x-0 bottom-0 z-40 border-x-0 border-b-0 px-2 pt-1.5 pb-[calc(0.35rem+env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(58,42,36,0.06)] md:hidden">
      <NavItems orientation="horizontal" />
    </div>
  );
}
