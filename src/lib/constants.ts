export const APP_NAME = "Capi";
export const APP_TAGLINE = "Gestão de Estética";
export const APP_DESCRIPTION =
  "Capi Gestão de Estética — pacientes, agenda e faturamento.";

export const NAV_ITEMS = [
  { href: "/inicio", label: "Início", icon: "home" },
  { href: "/pacientes", label: "Pacientes", icon: "users" },
  { href: "/agenda", label: "Agenda", icon: "calendar" },
  { href: "/servicos", label: "Serviços", icon: "sparkles" },
  { href: "/resumo", label: "Financeiro", icon: "wallet" },
  { href: "/configuracoes", label: "Configurações", icon: "settings" },
] as const;

export const PATIENT_MEDIA_BUCKET = "patient-media";
