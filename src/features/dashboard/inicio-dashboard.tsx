import Link from "next/link";
import { format } from "date-fns";
import { Plus } from "lucide-react";
import type { AppointmentWithRelations } from "@/features/appointments/queries";
import {
  DEFAULT_CONFIRMATION_TEMPLATE,
  fillReminderTemplate,
  reminderVarsFromAppointment,
} from "@/features/reminders/template";
import { RevenueWeekChart } from "@/features/dashboard/revenue-week-chart";
import { StatusPill } from "@/features/dashboard/status-pill";
import { WelcomeBanner } from "@/features/dashboard/welcome-banner";
import type {
  DashboardKpis,
  WeekRevenuePoint,
} from "@/features/dashboard/queries";
import { EmptyState } from "@/components/ui/empty-state";
import { formatCurrency } from "@/lib/utils/currency";
import { formatDate, formatTime } from "@/lib/utils/datetime";
import { whatsappUrl } from "@/lib/utils/phone";

type Birthday = {
  id: string;
  name: string;
  birth_date: string | null;
  phone: string;
};

function deltaLabel(current: number, previous: number, suffix = "") {
  const diff = current - previous;
  const sign = diff > 0 ? "+" : "";
  return `${sign}${diff}${suffix} vs. ontem`;
}

function percentDelta(current: number, previous: number) {
  if (previous === 0) {
    return current > 0 ? "+100% vs. ontem" : "0% vs. ontem";
  }
  const value = Math.round(((current - previous) / previous) * 100);
  const sign = value > 0 ? "+" : "";
  return `${sign}${value}% vs. ontem`;
}

function KpiCard({
  label,
  value,
  hint,
  delayClass,
}: {
  label: string;
  value: string;
  hint: string;
  delayClass?: string;
}) {
  const up = hint.trim().startsWith("+");
  return (
    <article
      className={`hover-lift animate-soft-rise relative overflow-hidden rounded-[1.35rem] border border-ink-100/80 bg-card p-4 shadow-[0_10px_30px_rgba(58,42,36,0.05)] sm:p-5 ${delayClass ?? ""}`}
    >
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-200 via-brand-600 to-gold-400"
      />
      <p className="text-sm font-medium text-ink-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-ink-900">
        {value}
      </p>
      <p
        className={`mt-2 text-xs font-semibold ${up ? "text-emerald-700" : "text-ink-400"}`}
      >
        {hint}
      </p>
    </article>
  );
}

export function InicioDashboard({
  firstName,
  todayLabel,
  logoUrl,
  bannerUrl,
  clinicName,
  todayAppointments,
  tomorrowReminders,
  recentAppointments,
  birthdays,
  weekRevenue,
  kpis,
  reminderTemplate,
}: {
  firstName: string;
  todayLabel: string;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  clinicName?: string | null;
  todayAppointments: AppointmentWithRelations[];
  tomorrowReminders: AppointmentWithRelations[];
  recentAppointments: AppointmentWithRelations[];
  birthdays: Birthday[];
  weekRevenue: WeekRevenuePoint[];
  kpis: DashboardKpis;
  reminderTemplate: string;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">
            Visão geral
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Acompanhe a rotina do seu estúdio.
          </p>
        </div>
        <Link
          href="/agenda"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-brand-700 px-4 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(163,78,64,0.22)] transition hover:bg-brand-800"
        >
          <Plus className="h-4 w-4" aria-hidden />
          Novo agendamento
        </Link>
      </div>

      <WelcomeBanner
        firstName={firstName}
        todayLabel={todayLabel}
        logoUrl={logoUrl}
        bannerUrl={bannerUrl}
        clinicName={clinicName}
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Agendamentos"
          value={String(kpis.todayAppointments)}
          hint={deltaLabel(
            kpis.todayAppointments,
            kpis.yesterdayAppointments,
          )}
          delayClass="animate-delay-1"
        />
        <KpiCard
          label="Novas pacientes"
          value={String(kpis.newPatientsToday)}
          hint={deltaLabel(
            kpis.newPatientsToday,
            kpis.newPatientsYesterday,
          )}
          delayClass="animate-delay-2"
        />
        <KpiCard
          label="Faturamento do dia"
          value={formatCurrency(kpis.dayRevenue)}
          hint={percentDelta(kpis.dayRevenue, kpis.yesterdayRevenue)}
          delayClass="animate-delay-3"
        />
        <KpiCard
          label="Ocupação da agenda"
          value={`${kpis.occupancyPercent}%`}
          hint={deltaLabel(
            kpis.occupancyPercent,
            kpis.yesterdayOccupancyPercent,
            " p.p.",
          )}
          delayClass="animate-delay-4"
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <RevenueWeekChart
          points={weekRevenue}
          total={kpis.weekRevenueTotal}
          prevTotal={kpis.prevWeekRevenueTotal}
        />

        <section className="rounded-[1.5rem] border border-ink-100/80 bg-card p-5 shadow-[0_10px_30px_rgba(58,42,36,0.05)] sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-ink-900">
                Agenda de hoje
              </h2>
              <p className="mt-1 text-sm text-ink-500">Horários do dia</p>
            </div>
            <Link
              href="/agenda"
              className="text-sm font-semibold text-brand-800"
            >
              Ver tudo
            </Link>
          </div>

          {todayAppointments.length === 0 ? (
            <EmptyState
              className="border-0 bg-transparent py-8"
              title="Sem atendimentos hoje"
              description="A agenda do dia está livre."
            />
          ) : (
            <ul className="space-y-3">
              {todayAppointments.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-2xl bg-ink-50 px-3.5 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink-900">
                      {formatTime(item.starts_at)}
                    </p>
                    <p className="truncate text-sm text-ink-700">
                      {item.patients?.name ?? "Paciente"}
                    </p>
                    <p className="truncate text-xs text-ink-500">
                      {item.services?.name ?? "Serviço"}
                    </p>
                  </div>
                  <StatusPill status={item.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </section>

      <section className="rounded-[1.5rem] border border-ink-100/80 bg-card p-5 shadow-[0_10px_30px_rgba(58,42,36,0.05)] sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-ink-900">
              Agendamentos recentes
            </h2>
            <p className="mt-1 text-sm text-ink-500">
              Últimos horários da sua clínica
            </p>
          </div>
        </div>

        {recentAppointments.length === 0 ? (
          <EmptyState
            className="border-0 bg-transparent py-8"
            title="Nenhum agendamento recente"
            description="Quando houver horários, eles aparecem aqui."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-ink-100 text-ink-400">
                  <th className="px-2 py-3 font-semibold">Paciente</th>
                  <th className="px-2 py-3 font-semibold">Serviço</th>
                  <th className="px-2 py-3 font-semibold">Data</th>
                  <th className="px-2 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentAppointments.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-ink-50 last:border-0"
                  >
                    <td className="px-2 py-3 font-medium text-ink-900">
                      {item.patients?.name ?? "Paciente"}
                    </td>
                    <td className="px-2 py-3 text-ink-600">
                      {item.services?.name ?? "Serviço"}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-ink-600">
                      {formatDate(item.starts_at, "dd/MM")} ·{" "}
                      {formatTime(item.starts_at)}
                    </td>
                    <td className="px-2 py-3">
                      <StatusPill status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-[1.5rem] border border-ink-100/80 bg-card p-5 shadow-[0_10px_30px_rgba(58,42,36,0.05)] sm:p-6">
          <h2 className="text-lg font-semibold text-ink-900">
            Confirmar presença
          </h2>
          <p className="mt-1 text-sm text-ink-500">
            Amanhã · um toque abre o WhatsApp com a mensagem pronta
          </p>
          {tomorrowReminders.length === 0 ? (
            <EmptyState
              className="mt-2 border-0 bg-transparent py-8"
              title="Nada para confirmar"
              description="Não há agendamentos para amanhã."
            />
          ) : (
            <ul className="mt-4 space-y-2">
              {tomorrowReminders.map((item) => {
                const vars = reminderVarsFromAppointment({
                  patientName: item.patients?.name ?? "",
                  serviceName: item.services?.name ?? "",
                  startsAt: item.starts_at,
                });
                const confirmMessage = fillReminderTemplate(
                  DEFAULT_CONFIRMATION_TEMPLATE,
                  vars,
                );
                const reminderMessage = fillReminderTemplate(
                  reminderTemplate,
                  vars,
                );
                return (
                  <li
                    key={item.id}
                    className="flex flex-col gap-3 rounded-2xl bg-ink-50 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink-900">
                        {item.patients?.name}
                      </p>
                      <p className="text-sm text-ink-500">
                        {formatTime(item.starts_at)} · {item.services?.name}
                      </p>
                    </div>
                    {item.patients?.phone ? (
                      <div className="flex shrink-0 items-center gap-2">
                        <a
                          href={whatsappUrl(
                            item.patients.phone,
                            reminderMessage,
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-10 items-center rounded-xl border border-ink-200 bg-card px-3 text-sm font-semibold text-ink-700"
                        >
                          Lembrete
                        </a>
                        <a
                          href={whatsappUrl(
                            item.patients.phone,
                            confirmMessage,
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-10 items-center rounded-xl bg-emerald-600 px-3 text-sm font-semibold text-white"
                        >
                          Confirmar
                        </a>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {birthdays.length > 0 ? (
          <section className="rounded-[1.5rem] border border-ink-100/80 bg-card p-5 shadow-[0_10px_30px_rgba(58,42,36,0.05)] sm:p-6">
            <h2 className="text-lg font-semibold text-ink-900">
              Aniversariantes da semana
            </h2>
            <ul className="mt-4 space-y-2">
              {birthdays.map((person) => (
                <li
                  key={person.id}
                  className="flex items-center justify-between rounded-2xl bg-ink-50 px-3.5 py-3 text-sm"
                >
                  <span className="font-medium text-ink-800">{person.name}</span>
                  <span className="text-ink-500">
                    {person.birth_date
                      ? format(
                          new Date(`${person.birth_date}T12:00:00`),
                          "dd/MM",
                        )
                      : ""}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <section className="rounded-[1.5rem] border border-ink-100/80 bg-card p-5 shadow-[0_10px_30px_rgba(58,42,36,0.05)] sm:p-6">
            <h2 className="text-lg font-semibold text-ink-900">
              Aniversariantes da semana
            </h2>
            <EmptyState
              className="mt-2 border-0 bg-transparent py-8"
              title="Nenhum aniversário próximo"
              description="Os aniversários da semana aparecem aqui."
            />
          </section>
        )}
      </section>
    </div>
  );
}
