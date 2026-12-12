import type { Metadata } from "next";
import { LegalDoc, LegalSection } from "@/features/marketing/legal-doc";

export const metadata: Metadata = {
  title: "Privacidade",
  description:
    "Rascunho da política de privacidade da Capi — gestão para estúdios de estética.",
};

export default function PrivacidadePage() {
  return (
    <LegalDoc title="Política de Privacidade" updatedAt="12/12/2026">
      <LegalSection title="1. Quem somos">
        <p>
          A Capi é um sistema de gestão para profissionais de estética que
          trabalham de forma individual. Esta página descreve, em linguagem
          simples, como tratamos dados pessoais no uso do produto.
        </p>
      </LegalSection>

      <LegalSection title="2. Quais dados podem ser tratados">
        <p>Dependendo do uso da conta, a Capi pode armazenar:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>dados de cadastro da profissional (nome, e-mail, telefone, estúdio);</li>
          <li>dados de pacientes (identificação e contato);</li>
          <li>
            dados de saúde e estética fornecidos na anamnese e na evolução
            clínica;
          </li>
          <li>fotos clínicas e assinaturas digitais de termos;</li>
          <li>agendamentos, serviços, valores e registros financeiros.</li>
        </ul>
        <p>
          Anamnese e fotos são dados sensíveis sob a LGPD e devem ser tratados
          com cuidado especial.
        </p>
      </LegalSection>

      <LegalSection title="3. Para que usamos">
        <p>
          Os dados existem para a profissional organizar a rotina do estúdio:
          agenda, fichas, evolução, termos e financeiro. Não usamos o conteúdo
          clínico da conta para marketing a terceiros.
        </p>
      </LegalSection>

      <LegalSection title="4. Base e responsabilidade">
        <p>
          A profissional usuária é, em regra, a responsável pelo tratamento dos
          dados das pacientes que cadastra. A Capi atua como ferramenta de
          suporte a essa operação. Cabe à profissional obter os consentimentos
          e informações exigidos pela legislação aplicável.
        </p>
      </LegalSection>

      <LegalSection title="5. Compartilhamento">
        <p>
          Não vendemos dados pessoais. Podemos usar prestadores de
          infraestrutura necessários ao funcionamento do produto (por exemplo,
          hospedagem e autenticação), sempre no limite do serviço contratado.
        </p>
      </LegalSection>

      <LegalSection title="5.1. Cuidados operacionais">
        <p>
          No produto, cada conta acessa apenas os próprios registros. Fotos e
          assinaturas usam acesso controlado, e evitamos colocar dados sensíveis
          em links. Práticas adicionais de segurança e retenção devem ser
          confirmadas na revisão jurídica e na documentação operacional do
          ambiente em produção.
        </p>
      </LegalSection>

      <LegalSection title="6. Direitos e contatos">
        <p>
          Titulares podem solicitar acesso, correção, exclusão ou outras
          medidas previstas na LGPD junto à profissional responsável pela
          conta. Pedidos relacionados à operação da plataforma Capi devem ser
          feitos pelos canais oficiais do produto.
        </p>
      </LegalSection>

      <LegalSection title="7. Aviso">
        <p>
          Este documento é um rascunho para revisão jurídica. Não inventa
          certificações, prazos de retenção nem garantias técnicas além do que
          o produto efetivamente implementa hoje.
        </p>
      </LegalSection>
    </LegalDoc>
  );
}
