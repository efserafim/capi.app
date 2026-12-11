import type { AppointmentStatus } from "@/lib/supabase/types";

export const APPOINTMENT_STATUS_LABEL: Record<AppointmentStatus, string> = {
  scheduled: "Agendado",
  completed: "Concluído",
  cancelled: "Cancelado",
  no_show: "Faltou",
};

export const PAYMENT_METHOD_LABEL = {
  pix: "Pix",
  cash: "Dinheiro",
  card: "Cartão",
} as const;
