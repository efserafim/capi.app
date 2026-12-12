"use client";

import { NavItems } from "@/components/layout/nav-items";

export function BottomNav() {
  return (
    <div className="glass-panel fixed inset-x-0 bottom-0 z-40 border-x-0 border-b-0 px-2 pt-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))] shadow-[0_-10px_32px_rgba(58,42,36,0.07)] lg:hidden">
      <div className="mx-auto w-full max-w-2xl md:max-w-3xl">
        <NavItems orientation="horizontal" />
      </div>
    </div>
  );
}
