export const APP_NAME = "Capi";
export const APP_TAGLINE = "Gestão de Estética";
export const APP_DESCRIPTION =
  "Mais tempo para cuidar. Organize agenda, pacientes e financeiro do seu estúdio de estética — com a calma da Capi.";
export const APP_SHARE_TITLE = "capi. · Gestão de Estética";
export const APP_OG_IMAGE = "/brand/capi-wave-cutout.png";

export const NAV_ITEMS = [
  { href: "/inicio", label: "Início", icon: "home" },
  { href: "/pacientes", label: "Pacientes", icon: "users" },
  { href: "/agenda", label: "Agenda", icon: "calendar" },
  { href: "/servicos", label: "Serviços", icon: "sparkles" },
  { href: "/resumo", label: "Financeiro", icon: "wallet" },
  { href: "/configuracoes", label: "Configurações", icon: "settings" },
] as const;

export const PATIENT_MEDIA_BUCKET = "patient-media";
