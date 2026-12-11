"use server";

import { revalidatePath } from "next/cache";
import { addDays, setHours, setMinutes } from "date-fns";
import { requireUser } from "@/features/patients/auth";
import { emptyAnamnesisAnswers } from "@/features/patients/anamnesis";
import { DEFAULT_TERM_TEMPLATES } from "@/features/terms/defaults";

export type SeedActionState = {
  error?: string;
  success?: string;
};

export async function seedDemoData(): Promise<SeedActionState> {
  const { supabase, user } = await requireUser();

  const { count } = await supabase
    .from("patients")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  if ((count ?? 0) > 0) {
    return {
      error:
        "Já existem pacientes nesta conta. O seed só roda em base vazia para não duplicar.",
    };
  }

  const { data: services, error: servicesError } = await supabase
    .from("services")
    .insert([
      {
        user_id: user.id,
        name: "Limpeza de pele",
        price_cents: 18000,
        duration_minutes: 60,
        active: true,
      },
      {
        user_id: user.id,
        name: "Peeling químico",
        price_cents: 25000,
        duration_minutes: 45,
        active: true,
      },
      {
        user_id: user.id,
        name: "Design de sobrancelhas",
        price_cents: 8000,
        duration_minutes: 30,
        active: true,
      },
    ])
    .select("id, name, duration_minutes, price_cents");

  if (servicesError || !services?.length) {
    return { error: "Falha ao criar serviços de exemplo." };
  }

  const { data: patients, error: patientsError } = await supabase
    .from("patients")
    .insert([
      {
        user_id: user.id,
        name: "Ana Souza",
        phone: "11987654321",
        birth_date: "1992-05-14",
        email: "ana.souza@example.com",
        status: "active",
        notes: "Prefere horário pela manhã",
      },
      {
        user_id: user.id,
        name: "Beatriz Lima",
        phone: "21998887766",
        birth_date: "1988-11-02",
        status: "active",
      },
      {
        user_id: user.id,
        name: "Carla Mendes",
        phone: "31991112233",
        birth_date: "1995-03-28",
        status: "active",
        address: "Rua das Flores, 120 — Belo Horizonte",
      },
    ])
    .select("id, name");

  if (patientsError || !patients?.length) {
    return { error: "Falha ao criar pacientes de exemplo." };
  }

  await supabase.from("anamneses").insert(
    patients.map((patient) => ({
      user_id: user.id,
      patient_id: patient.id,
      answers: {
        ...emptyAnamnesisAnswers(),
        queixa_principal: "Melhora da textura e uniformidade da pele",
        expectativas: "Resultado natural e progressivo",
      },
    })),
  );

  const base = setMinutes(setHours(new Date(), 10), 0);
  const appointments = [
    {
      patient_id: patients[0].id,
      service_id: services[0].id,
      starts_at: base.toISOString(),
      ends_at: new Date(
        base.getTime() + services[0].duration_minutes * 60_000,
      ).toISOString(),
      status: "scheduled" as const,
    },
    {
      patient_id: patients[1].id,
      service_id: services[1].id,
      starts_at: addDays(base, 1).toISOString(),
      ends_at: new Date(
        addDays(base, 1).getTime() + services[1].duration_minutes * 60_000,
      ).toISOString(),
      status: "scheduled" as const,
    },
    {
      patient_id: patients[2].id,
      service_id: services[2].id,
      starts_at: addDays(base, -2).toISOString(),
      ends_at: new Date(
        addDays(base, -2).getTime() + services[2].duration_minutes * 60_000,
      ).toISOString(),
      status: "completed" as const,
      charged_cents: services[2].price_cents,
      payment_method: "pix" as const,
    },
  ];

  await supabase.from("appointments").insert(
    appointments.map((item) => ({
      user_id: user.id,
      ...item,
    })),
  );

  const { count: templateCount } = await supabase
    .from("term_templates")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  if ((templateCount ?? 0) === 0) {
    await supabase.from("term_templates").insert(
      DEFAULT_TERM_TEMPLATES.map((template) => ({
        user_id: user.id,
        ...template,
        source: "text" as const,
        active: true,
      })),
    );
  }

  revalidatePath("/pacientes");
  revalidatePath("/agenda");
  revalidatePath("/servicos");
  revalidatePath("/inicio");
  revalidatePath("/resumo");

  return {
    success:
      "Seed concluído: 3 pacientes, 3 serviços e agendamentos de exemplo.",
  };
}
