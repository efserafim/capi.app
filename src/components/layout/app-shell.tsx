import type { ReactNode } from "react";
import { BottomNav } from "@/components/layout/bottom-nav";
import { MobileHeader } from "@/components/layout/mobile-header";
import { Sidebar } from "@/components/layout/sidebar";

type AppShellProps = {
  children: ReactNode;
  userEmail?: string | null;
  fullName?: string | null;
  clinicName?: string | null;
  logoUrl?: string | null;
  isAdmin?: boolean;
};

export function AppShell({
  children,
  userEmail,
  fullName,
  clinicName,
  logoUrl,
  isAdmin = false,
}: AppShellProps) {
  return (
    <div className="flex min-h-dvh">
      <Sidebar
        userEmail={userEmail}
        fullName={fullName}
        clinicName={clinicName}
        logoUrl={logoUrl}
        isAdmin={isAdmin}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader
          userEmail={userEmail}
          fullName={fullName}
          clinicName={clinicName}
          logoUrl={logoUrl}
          isAdmin={isAdmin}
        />
        <main className="animate-soft-rise flex-1 px-4 pb-28 pt-5 sm:px-6 sm:pt-6 md:pb-8 lg:px-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
