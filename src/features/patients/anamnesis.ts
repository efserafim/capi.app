export type AnamnesisFieldType = "text" | "textarea" | "boolean" | "select";

export type AnamnesisField = {
  id: string;
  label: string;
  type: AnamnesisFieldType;
  placeholder?: string;
  options?: { value: string; label: string }[];
  hint?: string;
};

export type AnamnesisSection = {
  id: string;
  title: string;
  description?: string;
  fields: AnamnesisField[];
};

export const ANAMNESIS_SECTIONS: AnamnesisSection[] = [
  {
    id: "saude",
    title: "Histórico de saúde",
    description: "Condições clínicas relevantes para procedimentos estéticos.",
    fields: [
      {
        id: "historico_saude",
        label: "Doenças ou condições atuais/passadas",
        type: "textarea",
        placeholder: "Ex.: hipertensão, diabetes, tireoide, dermatite...",
      },
      {
        id: "alergias",
        label: "Alergias",
        type: "textarea",
        placeholder: "Medicamentos, cosméticos, látex, alimentos...",
      },
      {
        id: "medicamentos",
        label: "Medicamentos em uso",
        type: "textarea",
        placeholder: "Nome, dose e frequência, se souber",
      },
      {
        id: "cirurgias",
        label: "Cirurgias anteriores",
        type: "textarea",
        placeholder: "Procedimentos e aproximadamente quando",
      },
    ],
  },
  {
    id: "gestacao",
    title: "Gestação e lactação",
    fields: [
      {
        id: "gestante",
        label: "Está gestante?",
        type: "select",
        options: [
          { value: "", label: "Não informado" },
          { value: "nao", label: "Não" },
          { value: "sim", label: "Sim" },
          { value: "nao_se_aplica", label: "Não se aplica" },
        ],
      },
      {
        id: "lactacao",
        label: "Está amamentando?",
        type: "select",
        options: [
          { value: "", label: "Não informado" },
          { value: "nao", label: "Não" },
          { value: "sim", label: "Sim" },
          { value: "nao_se_aplica", label: "Não se aplica" },
        ],
      },
    ],
  },
  {
    id: "cuidados",
    title: "Cuidados com a pele e exposição",
    fields: [
      {
        id: "cosmeticos_acidos",
        label: "Uso de cosméticos, ácidos ou ativos",
        type: "textarea",
        placeholder: "Retinol, ácidos, clareadores, roacutan...",
      },
      {
        id: "exposicao_solar",
        label: "Exposição solar",
        type: "textarea",
        placeholder: "Frequência, uso de protetor, bronzeamento...",
      },
      {
        id: "habitos",
        label: "Hábitos",
        type: "textarea",
        placeholder: "Fumo, álcool, sono, atividade física, água...",
      },
    ],
  },
  {
    id: "queixa",
    title: "Queixa e expectativas",
    fields: [
      {
        id: "queixa_principal",
        label: "Queixa principal",
        type: "textarea",
        placeholder: "O que a paciente deseja tratar ou melhorar",
      },
      {
        id: "expectativas",
        label: "Expectativas com o tratamento",
        type: "textarea",
        placeholder: "Resultado desejado e prazo esperado",
      },
      {
        id: "observacoes_anamnese",
        label: "Observações adicionais",
        type: "textarea",
        placeholder: "Qualquer informação relevante",
      },
    ],
  },
];

export type AnamnesisAnswers = Record<string, string>;

export function emptyAnamnesisAnswers(): AnamnesisAnswers {
  const answers: AnamnesisAnswers = {};
  for (const section of ANAMNESIS_SECTIONS) {
    for (const field of section.fields) {
      answers[field.id] = "";
    }
  }
  return answers;
}

export function normalizeAnamnesisAnswers(
  raw: unknown,
): AnamnesisAnswers {
  const base = emptyAnamnesisAnswers();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return base;
  }

  const source = raw as Record<string, unknown>;
  for (const key of Object.keys(base)) {
    const value = source[key];
    if (typeof value === "string") {
      base[key] = value;
    } else if (typeof value === "boolean") {
      base[key] = value ? "sim" : "nao";
    } else if (value != null) {
      base[key] = String(value);
    }
  }

  return base;
}
