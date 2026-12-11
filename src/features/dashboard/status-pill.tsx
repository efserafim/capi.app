import { Badge } from "@/components/ui/badge";
import { APPOINTMENT_STATUS_LABEL } from "@/features/appointments/status-label";
import type { AppointmentStatus } from "@/lib/supabase/types";

const TONE: Record<
  AppointmentStatus,
  "success" | "warning" | "danger" | "brand" | "neutral"
> = {
  scheduled: "brand",
  completed: "success",
  cancelled: "danger",
  no_show: "warning",
};

export function StatusPill({ status }: { status: AppointmentStatus }) {
  return <Badge tone={TONE[status]}>{APPOINTMENT_STATUS_LABEL[status]}</Badge>;
}
