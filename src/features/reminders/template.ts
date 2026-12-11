import { format } from "date-fns";
import { toSaoPauloDate } from "@/lib/utils/datetime";

export const DEFAULT_WHATSAPP_TEMPLATE =
  "Olá {nome}! Lembrete do seu atendimento de {servico} em {data} às {hora}. Até breve! ✨";

export const DEFAULT_CONFIRMATION_TEMPLATE =
  "Olá {nome}! Pode confirmar seu horário de {servico} amanhã ({data}) às {hora}? Responda SIM para confirmar. ✨";

export type ReminderVars = {
  nome: string;
  data: string;
  hora: string;
  servico: string;
};

export function fillReminderTemplate(
  template: string,
  vars: ReminderVars,
): string {
  return template
    .replaceAll("{nome}", vars.nome)
    .replaceAll("{data}", vars.data)
    .replaceAll("{hora}", vars.hora)
    .replaceAll("{servico}", vars.servico);
}

export function reminderVarsFromAppointment(input: {
  patientName: string;
  serviceName: string;
  startsAt: string;
}): ReminderVars {
  const start = toSaoPauloDate(input.startsAt);
  return {
    nome: input.patientName,
    data: format(start, "dd/MM/yyyy"),
    hora: format(start, "HH:mm"),
    servico: input.serviceName,
  };
}

/**
 * Ponto de extensão futuro: trocar envio manual (wa.me) por API automática.
 * Mantemos a mesma assinatura de mensagem para facilitar a migração.
 */
export type ReminderDeliveryChannel = "whatsapp_manual" | "whatsapp_api";

export function getReminderDeliveryChannel(): ReminderDeliveryChannel {
  return "whatsapp_manual";
}
