import { requireUser } from "@/features/patients/auth";
import type { Tables } from "@/lib/supabase/types";

export type Service = Tables<"services">;

export async function listServices(options?: {
  activeOnly?: boolean;
}): Promise<Service[]> {
  const { supabase, user } = await requireUser();
  let query = supabase
    .from("services")
    .select("*")
    .eq("user_id", user.id)
    .order("name", { ascending: true });

  if (options?.activeOnly) {
    query = query.eq("active", true);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error("Não foi possível carregar os serviços.");
  }
  return data ?? [];
}

export async function getServiceById(id: string): Promise<Service | null> {
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("user_id", user.id)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error("Não foi possível carregar o serviço.");
  }
  return data;
}
