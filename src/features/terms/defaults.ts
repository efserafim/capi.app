export const DEFAULT_TERM_TEMPLATES = [
  {
    type: "consent" as const,
    title: "Termo de consentimento de procedimento",
    body: `Eu, {nome}, portador(a) do CPF {cpf}, telefone {telefone}, declaro ter sido informada(o) sobre o procedimento estético proposto, seus benefícios, riscos, cuidados e possíveis efeitos adversos.

Autorizo a realização do procedimento na data de {data}, comprometendo-me a seguir as orientações profissionais.

Declaro que as informações de saúde fornecidas são verdadeiras.`,
  },
  {
    type: "image_use" as const,
    title: "Autorização de uso de imagem",
    body: `Eu, {nome}, CPF {cpf}, autorizo o uso de imagens do meu rosto/corpo relacionadas ao atendimento estético para fins de documentação clínica e, se combinado, divulgação do antes/depois, respeitando minha dignidade.

Esta autorização pode ser revogada mediante solicitação por escrito.

Data: {data}`,
  },
  {
    type: "lgpd" as const,
    title: "Consentimento LGPD",
    body: `Eu, {nome}, CPF {cpf}, telefone {telefone}, autorizo o tratamento dos meus dados pessoais e dados sensíveis de saúde necessários à prestação do serviço de estética, incluindo anamnese, evolução e imagens clínicas.

Os dados serão armazenados com acesso restrito à profissional responsável e poderão ser exportados ou excluídos mediante solicitação.

Data: {data}`,
  },
];
