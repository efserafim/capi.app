import Image from "next/image";
import {
  CalendarDays,
  Home,
  Plus,
  Settings,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

const SIDEBAR = [
  { label: "Início", icon: Home, active: true },
  { label: "Agenda", icon: CalendarDays, active: false },
  { label: "Pacientes", icon: Users, active: false },
  { label: "Serviços", icon: Sparkles, active: false },
  { label: "Financeiro", icon: Wallet, active: false },
  { label: "Configurações", icon: Settings, active: false },
] as const;

const KPIS = [
  {
    label: "Agendamentos",
    value: "12",
    hint: "+3 vs. ontem",
    count: 12,
    suffix: "",
  },
  {
    label: "Novas pacientes",
    value: "4",
    hint: "+2 vs. ontem",
    count: 4,
    suffix: "",
  },
  {
    label: "Faturamento",
    value: "R$ 1.480",
    hint: "+12% vs. ontem",
    count: 1480,
    prefix: "R$ ",
    format: "currency" as const,
  },
  {
    label: "Ocupação",
    value: "78%",
    hint: "+5 p.p.",
    count: 78,
    suffix: "%",
  },
] as const;

const BARS = [42, 58, 36, 74, 88, 64, 50];

const AGENDA = [
  { time: "10:00", name: "Isabela Rocha", service: "Limpeza de pele", tone: "ok" },
  { time: "11:30", name: "Camila Mendes", service: "Design de sobrancelhas", tone: "warn" },
  { time: "14:00", name: "Renata Lima", service: "Drenagem", tone: "ok" },
] as const;

const APP_URL = "app.usecapi.app / inicio";

type DashboardPreviewProps = {
  variant?: "desktop" | "phone";
  className?: string;
  animatePanel?: boolean;
};

function BrowserChrome() {
  return (
    <div className="flex items-center gap-2 border-b border-ink-100 bg-ink-50 px-3 py-2.5">
      <span className="h-2.5 w-2.5 rounded-full bg-brand-200" />
      <span className="h-2.5 w-2.5 rounded-full bg-brand-100" />
      <span className="h-2.5 w-2.5 rounded-full bg-gold-400" />
      <span className="ml-2 truncate rounded-full bg-card px-3 py-1 text-[10px] font-medium text-ink-500">
        {APP_URL}
      </span>
    </div>
  );
}

function PhoneStatusBar() {
  return (
    <div className="flex items-center justify-between bg-ink-50 px-3.5 pt-2.5 pb-1.5 text-[9px] font-semibold text-ink-600">
      <span className="tabular-nums">9:41</span>
      <span className="mx-auto h-1 w-14 rounded-full bg-ink-300/80" />
      <span className="flex items-center gap-1 tabular-nums">
        <span aria-hidden>▮▮▮</span>
        <span>100%</span>
      </span>
    </div>
  );
}

function PreviewBody({
  compact = false,
  animatePanel = false,
}: {
  compact?: boolean;
  animatePanel?: boolean;
}) {
  return (
    <div className={cn("space-y-3 bg-surface", compact ? "p-2.5" : "p-3 sm:p-4")}>
      <div className="flex items-center justify-between gap-2">
        <div>
          <p
            className={cn(
              "font-semibold text-ink-900",
              compact ? "text-[11px]" : "text-[11px] sm:text-sm",
            )}
          >
            Visão geral
          </p>
          <p className="text-[10px] text-ink-500">Rotina do estúdio</p>
        </div>
        <span className="inline-flex h-8 items-center gap-1 rounded-full bg-brand-700 px-3 text-[10px] font-semibold text-white">
          <Plus className="h-3 w-3" />
          Novo
        </span>
      </div>

      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-brand-50 via-brand-100 to-brand-200 p-3">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-welcome text-lg font-semibold text-ink-900">
              Olá, Marina!
            </p>
            <p className="mt-1 text-[10px] text-ink-600">
              Veja o que está acontecendo no seu estúdio hoje.
            </p>
            <span className="mt-3 inline-flex rounded-full bg-brand-700 px-3 py-1.5 text-[10px] font-semibold text-white">
              Ver agenda de hoje →
            </span>
          </div>
          <div
            className={cn(
              "relative shrink-0 overflow-hidden rounded-full ring-2 ring-card/80",
              compact ? "h-14 w-14" : "h-16 w-16 sm:h-20 sm:w-20",
            )}
          >
            <Image
              src="/brand/capi-coffee.jpg"
              alt=""
              fill
              sizes="80px"
              className="object-cover"
            />
          </div>
        </div>
      </div>

      <div
        className={cn(
          "grid gap-2",
          compact ? "grid-cols-2" : "grid-cols-2 xl:grid-cols-4",
        )}
      >
        {(compact ? KPIS.slice(0, 2) : KPIS).map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-ink-100/80 bg-card p-2.5 shadow-sm"
          >
            <p className="text-[9px] font-medium text-ink-500">{kpi.label}</p>
            <p className="mt-1 text-sm font-semibold text-ink-900">
              {animatePanel && !compact ? (
                <span
                  data-lp-count={kpi.count}
                  data-lp-prefix={"prefix" in kpi ? kpi.prefix : ""}
                  data-lp-suffix={"suffix" in kpi ? kpi.suffix : ""}
                  data-lp-format={"format" in kpi ? kpi.format : ""}
                >
                  {kpi.value}
                </span>
              ) : (
                kpi.value
              )}
            </p>
            <p className="mt-1 text-[9px] font-semibold text-emerald-700">
              {kpi.hint}
            </p>
          </div>
        ))}
      </div>

      {!compact ? (
        <div className="grid gap-2 lg:grid-cols-[1.2fr_0.8fr]">
          <div
            className={cn(
              "rounded-2xl border border-ink-100/80 bg-card p-3 shadow-sm",
              animatePanel && "lp-chart",
            )}
          >
            <div className="mb-3 flex items-end justify-between">
              <div>
                <p className="text-[11px] font-semibold text-ink-900">
                  Faturamento
                </p>
                <p className="text-[9px] text-ink-500">Semana atual</p>
              </div>
              <p className="text-sm font-semibold text-ink-900">
                {animatePanel ? (
                  <span
                    data-lp-count="8450"
                    data-lp-prefix="R$ "
                    data-lp-format="currency"
                  >
                    R$ 8.450
                  </span>
                ) : (
                  "R$ 8.450"
                )}
              </p>
            </div>
            <div className="flex h-20 items-end gap-1.5">
              {BARS.map((height, index) => (
                <div
                  key={index}
                  className="flex flex-1 items-end self-stretch"
                >
                  <div
                    className={cn(
                      "w-full rounded-t-md bg-gradient-to-t from-brand-700 to-brand-100",
                      animatePanel && "lp-chart-bar",
                    )}
                    style={{
                      height: `${height}%`,
                      transitionDelay: animatePanel
                        ? `${index * 60}ms`
                        : undefined,
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-1 flex justify-between text-[8px] font-semibold text-ink-500 uppercase">
              {["S", "T", "Q", "Q", "S", "S", "D"].map((day, index) => (
                <span key={`${day}-${index}`} className="flex-1 text-center">
                  {day}
                </span>
              ))}
            </div>
          </div>

          <AgendaCard />
        </div>
      ) : (
        <AgendaCard />
      )}
    </div>
  );
}

function AgendaCard() {
  return (
    <div className="rounded-2xl border border-ink-100/80 bg-card p-3 shadow-sm">
      <p className="text-[11px] font-semibold text-ink-900">Agenda de hoje</p>
      <ul className="mt-2 space-y-2">
        {AGENDA.map((item) => (
          <li
            key={item.time}
            className="flex items-start justify-between gap-2 rounded-xl bg-ink-50 px-2.5 py-2"
          >
            <div className="min-w-0">
              <p className="text-[10px] font-semibold text-ink-900">
                {item.time} · {item.name}
              </p>
              <p className="truncate text-[9px] text-ink-500">{item.service}</p>
            </div>
            <span
              className={`shrink-0 rounded-md px-1.5 py-0.5 text-[8px] font-semibold ${
                item.tone === "ok"
                  ? "bg-emerald-500/15 text-emerald-800"
                  : "bg-gold-100 text-ink-800"
              }`}
            >
              {item.tone === "ok" ? "Agendado" : "Pendente"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DashboardPreview({
  variant = "desktop",
  className,
  animatePanel = false,
}: DashboardPreviewProps) {
  if (variant === "phone") {
    return (
      <div
        aria-hidden
        className={cn(
          "overflow-hidden rounded-[1.35rem] bg-card",
          className,
        )}
      >
        <PhoneStatusBar />
        <PreviewBody compact />
      </div>
    );
  }

  return (
    <div
      aria-hidden
      className={cn(
        "overflow-hidden rounded-[1.5rem] border border-ink-100/90 bg-card shadow-[0_28px_70px_rgba(58,42,36,0.12)]",
        className,
      )}
    >
      <BrowserChrome />

      <div className="grid min-h-[22rem] bg-surface sm:min-h-[26rem] lg:grid-cols-[7.5rem_minmax(0,1fr)]">
        <aside className="hidden border-r border-ink-100/80 bg-card/90 p-3 lg:block">
          <p className="px-2 text-[15px] font-semibold tracking-tight text-ink-900">
            capi<span className="text-brand-600">.</span>
          </p>
          <p className="mt-4 px-2 text-[9px] font-semibold tracking-[0.14em] text-ink-500 uppercase">
            Menu
          </p>
          <ul className="mt-2 space-y-1">
            {SIDEBAR.map((item) => {
              const Icon = item.icon;
              const isSettings = item.label === "Configurações";
              return (
                <li
                  key={item.label}
                  className={cn(
                    "flex items-center gap-2 rounded-xl px-2 py-2 text-[10px] font-medium",
                    item.active ? "bg-brand-100 text-ink-900" : "text-ink-500",
                    isSettings && "mt-3 border-t border-ink-100/80 pt-3",
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 stroke-2" />
                  {item.label}
                </li>
              );
            })}
          </ul>
        </aside>

        <PreviewBody animatePanel={animatePanel} />
      </div>
    </div>
  );
}
