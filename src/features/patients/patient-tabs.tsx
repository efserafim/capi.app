"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

const TABS = [
  { slug: "", label: "Dados" },
  { slug: "historico", label: "Histórico" },
  { slug: "anamnese", label: "Anamnese" },
  { slug: "evolucao", label: "Evolução" },
  { slug: "termos", label: "Termos" },
  { slug: "agendamentos", label: "Agendamentos" },
] as const;

export function PatientTabs({ patientId }: { patientId: string }) {
  const pathname = usePathname();
  const base = `/pacientes/${patientId}`;

  return (
    <div className="app-scroll-x -mx-4 px-4 sm:-mx-0 sm:px-0">
      <nav
        className="flex min-w-max gap-1 rounded-2xl border border-ink-100/80 bg-card/90 p-1.5 shadow-sm backdrop-blur"
        aria-label="Abas do paciente"
      >
        {TABS.map((tab) => {
          const href = tab.slug ? `${base}/${tab.slug}` : base;
          const active =
            tab.slug === ""
              ? pathname === base
              : pathname.startsWith(`${base}/${tab.slug}`);

          return (
            <Link
              key={tab.label}
              href={href}
              className={cn(
                "min-h-11 rounded-xl px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap transition md:px-4",
                active
                  ? "bg-brand-100 text-ink-900 shadow-sm"
                  : "text-ink-500 hover:bg-ink-50 hover:text-ink-800",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
