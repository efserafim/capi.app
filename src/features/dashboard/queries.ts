import {
  addDays,
  endOfDay,
  endOfMonth,
  format,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { requireUser } from "@/features/patients/auth";
import type { AppointmentWithRelations } from "@/features/appointments/queries";
import type { ExpenseCategory } from "@/lib/supabase/types";
import { nowInSaoPaulo, toSaoPauloDate } from "@/lib/utils/datetime";

const WORKDAY_MINUTES = 8 * 60;

export type WeekRevenuePoint = {
  key: string;
  label: string;
  revenue: number;
};

export type DashboardKpis = {
  todayAppointments: number;
  yesterdayAppointments: number;
  newPatientsToday: number;
  newPatientsYesterday: number;
  dayRevenue: number;
  yesterdayRevenue: number;
  occupancyPercent: number;
  yesterdayOccupancyPercent: number;
  weekRevenueTotal: number;
  prevWeekRevenueTotal: number;
};

function occupancyFromAppointments(
  rows: { services: { duration_minutes: number } | { duration_minutes: number }[] | null }[],
) {
  const minutes = rows.reduce((sum, row) => {
    const service = Array.isArray(row.services) ? row.services[0] : row.services;
    return sum + (service?.duration_minutes ?? 0);
  }, 0);
  return Math.min(100, Math.round((minutes / WORKDAY_MINUTES) * 100));
}

export async function getDashboardData() {
  const { supabase, user } = await requireUser();
  const now = nowInSaoPaulo();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);
  const yesterdayStart = startOfDay(subDays(now, 1));
  const yesterdayEnd = endOfDay(subDays(now, 1));
  const tomorrowStart = startOfDay(addDays(now, 1));
  const tomorrowEnd = endOfDay(addDays(now, 1));
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd = endOfDay(addDays(weekStart, 6));
  const prevWeekStart = startOfDay(subDays(weekStart, 7));
  const prevWeekEnd = endOfDay(subDays(weekStart, 1));
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const recentFrom = startOfDay(subDays(now, 14));

  const [
    { data: today },
    { data: yesterday },
    { data: tomorrow },
    { data: patients },
    { data: monthCompleted },
    { data: weekCompleted },
    { data: prevWeekCompleted },
    newPatientsTodayRes,
    newPatientsYesterdayRes,
    { data: recent },
  ] = await Promise.all([
    supabase
      .from("appointments")
      .select(
        "*, patients(id, name, phone), services(id, name, price_cents, duration_minutes)",
      )
      .eq("user_id", user.id)
      .gte("starts_at", todayStart.toISOString())
      .lte("starts_at", todayEnd.toISOString())
      .neq("status", "cancelled")
      .order("starts_at", { ascending: true }),
    supabase
      .from("appointments")
      .select(
        "charged_cents, status, services(duration_minutes)",
      )
      .eq("user_id", user.id)
      .gte("starts_at", yesterdayStart.toISOString())
      .lte("starts_at", yesterdayEnd.toISOString())
      .neq("status", "cancelled"),
    supabase
      .from("appointments")
      .select(
        "*, patients(id, name, phone), services(id, name, price_cents, duration_minutes)",
      )
      .eq("user_id", user.id)
      .eq("status", "scheduled")
      .gte("starts_at", tomorrowStart.toISOString())
      .lte("starts_at", tomorrowEnd.toISOString())
      .order("starts_at", { ascending: true }),
    supabase
      .from("patients")
      .select("id, name, birth_date, phone")
      .eq("user_id", user.id)
      .is("archived_at", null)
      .not("birth_date", "is", null),
    supabase
      .from("appointments")
      .select("charged_cents")
      .eq("user_id", user.id)
      .eq("status", "completed")
      .gte("starts_at", monthStart.toISOString())
      .lte("starts_at", monthEnd.toISOString()),
    supabase
      .from("appointments")
      .select("starts_at, charged_cents")
      .eq("user_id", user.id)
      .eq("status", "completed")
      .gte("starts_at", weekStart.toISOString())
      .lte("starts_at", weekEnd.toISOString()),
    supabase
      .from("appointments")
      .select("charged_cents")
      .eq("user_id", user.id)
      .eq("status", "completed")
      .gte("starts_at", prevWeekStart.toISOString())
      .lte("starts_at", prevWeekEnd.toISOString()),
    supabase
      .from("patients")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .is("archived_at", null)
      .gte("created_at", todayStart.toISOString())
      .lte("created_at", todayEnd.toISOString()),
    supabase
      .from("patients")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .is("archived_at", null)
      .gte("created_at", yesterdayStart.toISOString())
      .lte("created_at", yesterdayEnd.toISOString()),
    supabase
      .from("appointments")
      .select(
        "*, patients(id, name, phone), services(id, name, price_cents, duration_minutes)",
      )
      .eq("user_id", user.id)
      .gte("starts_at", recentFrom.toISOString())
      .lte("starts_at", todayEnd.toISOString())
      .order("starts_at", { ascending: false })
      .limit(8),
  ]);

  type DayMetricRow = {
    charged_cents: number | null;
    status: string;
    services: { duration_minutes: number } | { duration_minutes: number }[] | null;
  };

  const todayAppointments = (today ?? []) as AppointmentWithRelations[];
  const yesterdayRows = (yesterday ?? []) as DayMetricRow[];
  const weekRows = (weekCompleted ?? []) as {
    starts_at: string;
    charged_cents: number | null;
  }[];

  const dayRevenue = todayAppointments
    .filter((row) => row.status === "completed")
    .reduce((sum, row) => sum + (row.charged_cents ?? 0), 0);
  const yesterdayRevenue = yesterdayRows
    .filter((row) => row.status === "completed")
    .reduce((sum, row) => sum + (row.charged_cents ?? 0), 0);

  const weekMap = new Map<string, number>();
  for (let index = 0; index < 7; index += 1) {
    const day = addDays(weekStart, index);
    weekMap.set(format(day, "yyyy-MM-dd"), 0);
  }
  for (const row of weekRows) {
    const key = format(toSaoPauloDate(row.starts_at), "yyyy-MM-dd");
    weekMap.set(key, (weekMap.get(key) ?? 0) + (row.charged_cents ?? 0));
  }

  const weekRevenue: WeekRevenuePoint[] = Array.from(weekMap.entries()).map(
    ([key, revenue]) => ({
      key,
      label: format(toSaoPauloDate(`${key}T12:00:00`), "EEE", { locale: ptBR }),
      revenue,
    }),
  );

  const weekRevenueTotal = weekRevenue.reduce((sum, point) => sum + point.revenue, 0);
  const prevWeekRevenueTotal = (prevWeekCompleted ?? []).reduce(
    (sum, row) => sum + (row.charged_cents ?? 0),
    0,
  );

  const upcomingDays = new Set(
    Array.from({ length: 8 }, (_, index) =>
      format(addDays(now, index), "MM-dd"),
    ),
  );
  const birthdays = (patients ?? []).filter((patient) => {
    if (!patient.birth_date) return false;
    const birth = toSaoPauloDate(`${patient.birth_date}T12:00:00`);
    return upcomingDays.has(format(birth, "MM-dd"));
  });

  const monthRevenue = (monthCompleted ?? []).reduce(
    (sum, row) => sum + (row.charged_cents ?? 0),
    0,
  );

  const kpis: DashboardKpis = {
    todayAppointments: todayAppointments.length,
    yesterdayAppointments: yesterdayRows.length,
    newPatientsToday: newPatientsTodayRes.count ?? 0,
    newPatientsYesterday: newPatientsYesterdayRes.count ?? 0,
    dayRevenue,
    yesterdayRevenue,
    occupancyPercent: occupancyFromAppointments(todayAppointments),
    yesterdayOccupancyPercent: occupancyFromAppointments(yesterdayRows),
    weekRevenueTotal,
    prevWeekRevenueTotal,
  };

  return {
    todayAppointments,
    tomorrowReminders: (tomorrow ?? []) as AppointmentWithRelations[],
    recentAppointments: (recent ?? []) as AppointmentWithRelations[],
    birthdays: birthdays.slice(0, 10),
    monthRevenue,
    weekRevenue,
    kpis,
  };
}

export async function getMonthSummary(options: {
  from: string;
  to: string;
}) {
  const { supabase, user } = await requireUser();
  const from = startOfDay(new Date(options.from));
  const to = endOfDay(new Date(options.to));
  const prevFrom = startOfMonth(subMonths(from, 1));
  const prevTo = endOfMonth(subMonths(from, 1));

  const [
    { data: rows },
    { data: prevRows },
    { data: pendingRows },
    { data: expenseRows },
  ] = await Promise.all([
    supabase
      .from("appointments")
      .select(
        "id, starts_at, status, charged_cents, payment_method, services(id, name, price_cents), patients(id, name)",
      )
      .eq("user_id", user.id)
      .eq("status", "completed")
      .gte("starts_at", from.toISOString())
      .lte("starts_at", to.toISOString())
      .order("starts_at", { ascending: true }),
    supabase
      .from("appointments")
      .select("charged_cents")
      .eq("user_id", user.id)
      .eq("status", "completed")
      .gte("starts_at", prevFrom.toISOString())
      .lte("starts_at", prevTo.toISOString()),
    supabase
      .from("appointments")
      .select("charged_cents, services(price_cents)")
      .eq("user_id", user.id)
      .eq("status", "scheduled")
      .gte("starts_at", from.toISOString())
      .lte("starts_at", to.toISOString()),
    supabase
      .from("expenses")
      .select(
        "id, description, amount_cents, category, spent_on, notes, created_at",
      )
      .eq("user_id", user.id)
      .gte("spent_on", format(from, "yyyy-MM-dd"))
      .lte("spent_on", format(to, "yyyy-MM-dd"))
      .order("spent_on", { ascending: false }),
  ]);

  type SummaryRow = {
    id: string;
    starts_at: string;
    charged_cents: number | null;
    payment_method: string | null;
    services: { id: string; name: string } | { id: string; name: string }[] | null;
    patients: { id: string; name: string } | { id: string; name: string }[] | null;
  };

  const completed = (rows ?? []) as unknown as SummaryRow[];
  const totalRevenue = completed.reduce(
    (sum, row) => sum + (row.charged_cents ?? 0),
    0,
  );
  const prevRevenue = ((prevRows ?? []) as { charged_cents: number | null }[]).reduce(
    (sum, row) => sum + (row.charged_cents ?? 0),
    0,
  );

  const rankingMap = new Map<string, { name: string; count: number; revenue: number }>();
  for (const row of completed) {
    const service = Array.isArray(row.services) ? row.services[0] : row.services;
    const key = service?.id ?? "sem-servico";
    const name = service?.name ?? "Sem serviço";
    const current = rankingMap.get(key) ?? { name, count: 0, revenue: 0 };
    current.count += 1;
    current.revenue += row.charged_cents ?? 0;
    rankingMap.set(key, current);
  }

  const ranking = Array.from(rankingMap.values()).sort(
    (a, b) => b.revenue - a.revenue,
  );

  const pendingRevenue = (
    (pendingRows ?? []) as {
      charged_cents: number | null;
      services:
        | { price_cents: number }
        | { price_cents: number }[]
        | null;
    }[]
  ).reduce((sum, row) => {
    const service = Array.isArray(row.services) ? row.services[0] : row.services;
    return sum + (row.charged_cents ?? service?.price_cents ?? 0);
  }, 0);

  type ExpenseSummaryRow = {
    id: string;
    description: string;
    amount_cents: number;
    category: ExpenseCategory;
    spent_on: string;
    notes: string | null;
  };

  const expenses = (expenseRows ?? []) as ExpenseSummaryRow[];
  const totalExpenses = expenses.reduce(
    (sum, row) => sum + row.amount_cents,
    0,
  );

  return {
    totalRevenue,
    prevRevenue,
    pendingRevenue,
    totalExpenses,
    profit: totalRevenue - totalExpenses,
    appointmentCount: completed.length,
    ranking,
    rows: completed,
    expenses,
    from: from.toISOString(),
    to: to.toISOString(),
  };
}
