import type { Metadata } from "next";
import { LegalDoc, LegalSection } from "@/features/marketing/legal-doc";

export const metadata: Metadata = {
  title: "Termos de uso",
  description:
    "Rascunho dos termos de uso da Capi — gestão para estúdios de estética.",
};

export default function TermosPage() {
  return (
    <LegalDoc title="Termos de Uso" updatedAt="12/12/2026">
      <LegalSection title="1. Objeto">
        <p>
          Estes termos regulam o uso da Capi, software de gestão voltado a
          profissionais de estética em uso individual: agenda, pacientes,
          anamnese, evolução, termos e financeiro.
        </p>
      </LegalSection>

      <LegalSection title="2. Conta e elegibilidade">
        <p>
          Para usar o painel é necessário criar uma conta, confirmar o e-mail e,
          quando aplicável, aguardar liberação de acesso. A profissional é
          responsável por manter senha forte e não compartilhar o login.
        </p>
      </LegalSection>

      <LegalSection title="3. Uso adequado">
        <p>A Capi deve ser usada para fins lícitos de gestão do estúdio. É vedado:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>tentar acessar dados de outras contas;</li>
          <li>usar o sistema para fins ilícitos ou discriminatórios;</li>
          <li>
            cadastrar dados de pacientes sem base legal ou consentimento
            adequado;
          </li>
          <li>interferir na segurança ou disponibilidade do serviço.</li>
        </ul>
      </LegalSection>

      <LegalSection title="4. Dados de pacientes">
        <p>
          A profissional reconhece que anamnese, evolução e fotos podem
          constituir dados sensíveis. Cabe a ela informar pacientes, obter
          autorizações necessárias e usar os recursos da Capi (como termos e
          controle de acesso) de forma responsável.
        </p>
      </LegalSection>

      <LegalSection title="5. Disponibilidade e alterações">
        <p>
          Podemos melhorar, corrigir ou alterar funcionalidades. Quando
          mudanças forem relevantes para o uso ou para estes termos,
          atualizaremos esta página e a data de revisão.
        </p>
      </LegalSection>

      <LegalSection title="6. Limitação">
        <p>
          A Capi é uma ferramenta de organização. Não substitui orientação
          jurídica, contábil ou clínica. Na medida permitida pela lei, a
          responsabilidade por conteúdo lançado na conta é da profissional
          usuária.
        </p>
      </LegalSection>

      <LegalSection title="7. Aviso">
        <p>
          Este documento é um rascunho para revisão jurídica. Não descreve
          práticas de segurança, SLAs ou obrigações que ainda não estejam
          formalmente adotadas.
        </p>
      </LegalSection>
    </LegalDoc>
  );
}
