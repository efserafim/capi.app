export const DEFAULT_IMAGE_USE_TEMPLATE = {
  type: "image_use" as const,
  title: "Autorização de uso de imagem",
  body: `Eu, {nome}, CPF {cpf}, autorizo o uso de imagens do meu rosto/corpo relacionadas ao atendimento estético para fins de documentação clínica e, se combinado, divulgação do antes/depois, respeitando minha dignidade.

Esta autorização pode ser revogada mediante solicitação por escrito.

Data: {data}`,
};

export const DEFAULT_LGPD_TEMPLATE = {
  type: "lgpd" as const,
  title: "Consentimento LGPD",
  body: `Eu, {nome}, CPF {cpf}, telefone {telefone}, autorizo o tratamento dos meus dados pessoais e dados sensíveis de saúde necessários à prestação do serviço de estética, incluindo anamnese, evolução e imagens clínicas.

Os dados serão armazenados com acesso restrito à profissional responsável e poderão ser exportados ou excluídos mediante solicitação.

Data: {data}`,
};

const DECLARACAO_FINAL = `Declaro que:
• Recebi explicações claras sobre o procedimento, benefícios, riscos e cuidados necessários;
• Tive oportunidade de esclarecer minhas dúvidas;
• Informei corretamente minhas condições de saúde;
• Estou ciente de que os resultados variam de acordo com cada organismo e que não há garantia de resultado.

Profissional responsável: {profissional}
Registro profissional: {registro}
Data: {data}`;

/** Biblioteca de TCLEs por procedimento (editáveis no app). */
export const PROCEDURE_TERM_LIBRARY = [
  {
    type: "consent" as const,
    title: "Limpeza de pele",
    body: `1. DESCRIÇÃO DO PROCEDIMENTO
A limpeza de pele é um procedimento estético destinado à higienização e desobstrução da pele, podendo incluir limpeza, esfoliação, aplicação de produtos específicos, extração de comedões e aplicação de produtos calmantes e/ou hidratantes, de acordo com a avaliação e as necessidades da pele.
O procedimento tem como objetivo auxiliar na remoção de impurezas, excesso de oleosidade e comedões, contribuindo para a melhora da aparência e da qualidade da pele.

2. POSSÍVEIS REAÇÕES E RISCOS
Após o procedimento, podem ocorrer temporariamente:
• Vermelhidão;
• Sensibilidade ou ardência;
• Pequeno inchaço;
• Descamação;
• Ressecamento;
• Pequenos hematomas, especialmente após extrações;
• Irritação ou aumento temporário da sensibilidade da pele;
• Formação de pequenas crostas em áreas submetidas à extração.
Estou ciente de que a intensidade e a duração dessas reações podem variar de acordo com a sensibilidade e as características da minha pele.

3. CONTRAINDICAÇÕES
O procedimento poderá ser contraindicado ou adiado em casos de:
• Infecção ou inflamação ativa na região;
• Feridas, queimaduras ou lesões abertas;
• Herpes ativa ou outras infecções cutâneas;
• Alergia ou sensibilidade aos produtos utilizados;
• Irritação ou sensibilização intensa da pele;
• Procedimentos estéticos recentes na região, conforme avaliação profissional;
• Uso de determinados medicamentos ou tratamentos que aumentem a sensibilidade da pele;
• Outras condições identificadas durante a avaliação profissional.

4. CUIDADOS PÓS-PROCEDIMENTO
Após a limpeza de pele, recomenda-se:
• Evitar tocar ou manipular excessivamente a pele;
• Não realizar esfoliações ou utilizar produtos irritantes sem orientação;
• Evitar exposição solar intensa;
• Utilizar protetor solar;
• Evitar calor excessivo, sauna e água muito quente nas primeiras horas, conforme orientação;
• Não espremer ou remover possíveis crostas ou lesões decorrentes das extrações;
• Seguir as orientações específicas fornecidas pelo profissional.

${DECLARACAO_FINAL}`,
  },
  {
    type: "consent" as const,
    title: "Peeling químico",
    body: `1. DESCRIÇÃO DO PROCEDIMENTO
O peeling químico consiste na aplicação de substâncias ácidas na pele com o objetivo de promover renovação celular, clareamento de manchas, melhora da textura, redução de acne, controle da oleosidade e estímulo de colágeno. A intensidade do peeling pode variar entre superficial, médio ou profundo, conforme avaliação profissional.

2. BENEFÍCIOS ESPERADOS
• Renovação celular acelerada;
• Melhora da textura e viço da pele;
• Redução de manchas e hiperpigmentações;
• Controle da oleosidade e melhora da acne;
• Redução de linhas finas;
• Estímulo de colágeno (dependendo do tipo de ácido).

3. POSSÍVEIS RISCOS E EFEITOS COLATERAIS
• Ardência leve a moderada durante a aplicação;
• Vermelhidão;
• Descamação leve a intensa, conforme o ácido utilizado;
• Sensibilidade e ressecamento temporário;
• Formação de crostículas;
• Hiperpigmentação pós-inflamatória, caso não haja adesão ao uso de filtro solar;
• Risco de infecção se as orientações forem descumpridas.

4. CONTRAINDICAÇÕES
Estou ciente de que não devo realizar o procedimento caso tenha:
• Acne ativa inflamatória severa;
• Herpes ativo;
• Feridas abertas, infecções ou irritações na pele;
• Alergia a algum componente do peeling;
• Gestação ou lactação (dependendo do ácido utilizado);
• Uso recente de isotretinoína oral (de acordo com avaliação profissional);
• Doenças autoimunes descompensadas;
• Diabetes descontrolado.

5. CUIDADOS PRÉ-PROCEDIMENTO
• Evitar exposição solar 72h antes;
• Suspender uso de ácidos e vitamina C por 48h antes (salvo orientação contrária);
• Não realizar depilação, laser ou esfoliação 7 dias antes;
• Informar ao profissional qualquer alteração de saúde ou uso de medicamentos.

6. CUIDADOS PÓS-PROCEDIMENTO
• Evitar sol por 7 dias e usar protetor solar conforme orientado;
• Não retirar manualmente peles ou crostículas;
• Não utilizar maquiagem por 24h;
• Suspender uso de ácidos por 72h ou conforme orientação;
• Usar produtos calmantes e regeneradores indicados pelo profissional;
• Evitar piscina, sauna, academia e calor excessivo por 48h.

7. RESULTADOS
Compreendo que os resultados variam de acordo com o tipo de ácido, intensidade do peeling, condições individuais da pele, rotina domiciliar e estilo de vida. Nenhum profissional pode garantir resultados exatos.

${DECLARACAO_FINAL}`,
  },
  {
    type: "consent" as const,
    title: "Microagulhamento facial",
    body: `1. DESCRIÇÃO
O microagulhamento é um procedimento estético realizado através de microperfurações controladas na pele, utilizando dispositivo específico com microagulhas estéreis, com o objetivo de estimular a produção de colágeno, renovação celular e potencializar a permeação de ativos.

2. BENEFÍCIOS
Pode ser indicado para auxiliar em:
• Envelhecimento cutâneo;
• Linhas finas e rugas;
• Flacidez leve;
• Cicatrizes de acne;
• Manchas e melasma;
• Poros dilatados;
• Estrias;
• Melhora da textura e viço da pele.

3. POSSÍVEIS REAÇÕES ADVERSAS E EFEITOS COLATERAIS
Estou ciente de que após o procedimento podem ocorrer:
• Vermelhidão;
• Sensibilidade local;
• Ardência leve;
• Inchaço discreto;
• Descamação;
• Pequenos sangramentos puntiformes;
• Formação de crostas leves.

4. REAÇÕES MENOS FREQUENTES
Também fui informado(a) de que, embora raros, podem ocorrer:
• Alergias;
• Infecção;
• Manchas pós-inflamatórias;
• Reativação de herpes;
• Cicatrização inadequada;
• Resultados insatisfatórios.

5. CONTRAINDICAÇÕES
Declaro que informei corretamente meu histórico de saúde e estou ciente de que o procedimento pode não ser indicado em casos como:
• Gestação e amamentação;
• Infecções ativas na pele;
• Acne inflamatória ativa;
• Herpes em atividade;
• Doenças autoimunes descompensadas;
• Uso de isotretinoína recente;
• Tendência à queloide;
• Diabetes descompensada;
• Uso de anticoagulantes.

6. ORIENTAÇÕES PÓS-PROCEDIMENTO
Comprometo-me a seguir corretamente as orientações fornecidas, incluindo:
• Uso diário de protetor solar;
• Não manipular ou coçar a região;
• Evitar exposição solar intensa;
• Evitar calor excessivo, sauna e piscina nas primeiras 48 horas;
• Utilizar apenas os produtos orientados pelo profissional.

${DECLARACAO_FINAL}`,
  },
  {
    type: "consent" as const,
    title: "PEIM",
    body: `1. DESCRIÇÃO
O PEIM – Procedimento Estético Injetável para Microvasos consiste na aplicação, por meio de pequenas injeções, de substância esclerosante diretamente nos microvasos selecionados, com o objetivo de reduzir sua aparência.
O procedimento é realizado após avaliação individualizada, considerando as características da região a ser tratada, condições de saúde, histórico do(a) paciente e possíveis contraindicações.

2. OBJETIVO DO PROCEDIMENTO
O objetivo do PEIM é promover a redução da aparência dos microvasos tratados. O resultado pode variar de acordo com características individuais, quantidade e características dos vasos, resposta do organismo e cuidados realizados antes e após o procedimento.
Não há garantia de eliminação completa dos microvasos ou de resultado permanente.

3. POSSÍVEIS REAÇÕES ADVERSAS E EFEITOS COLATERAIS
Estou ciente de que após o procedimento podem ocorrer:
• Dor ou desconforto no local da aplicação;
• Vermelhidão e sensibilidade;
• Inchaço;
• Pequenos hematomas;
• Coceira ou ardência;
• Alterações temporárias na coloração da pele;
• Formação de pequenas áreas endurecidas;
• Aparecimento de novos vasos ou persistência dos vasos tratados;
• Alterações de pigmentação;
• Inflamação ou infecção;
• Reações de hipersensibilidade à substância utilizada.

4. CONTRAINDICAÇÕES
Declaro que informei corretamente meu histórico de saúde e estou ciente de que o procedimento pode não ser indicado em casos como:
• Doenças ou condições de saúde preexistentes;
• Uso de medicamentos;
• Alergias ou reações anteriores;
• Histórico de problemas circulatórios ou vasculares;
• Gestação ou possibilidade de gestação;
• Procedimentos recentes;
• Tratamentos em andamento;
• Outras informações que possam interferir na segurança do procedimento.

5. ORIENTAÇÕES PÓS-PROCEDIMENTO
Comprometo-me a seguir corretamente as orientações fornecidas, incluindo:
• Uso diário de protetor solar;
• Não manipular ou coçar a região;
• Evitar exposição solar intensa;
• Evitar calor excessivo, sauna, piscina e exercício físico por 48h;
• Utilizar apenas os produtos orientados pelo profissional.

6. RESULTADOS
Estou ciente de que a resposta ao tratamento é individual e que os resultados podem variar.
Fui informado(a) de que poderá haver necessidade de novas sessões, conforme avaliação do profissional responsável, e que o tratamento não impede necessariamente o surgimento de novos microvasos.

${DECLARACAO_FINAL}`,
  },
  {
    type: "consent" as const,
    title: "Toxina botulínica",
    body: `1. DESCRIÇÃO DO PROCEDIMENTO
A aplicação de toxina botulínica consiste na injeção de pequenas quantidades do produto em músculos previamente avaliados, com o objetivo de reduzir temporariamente sua atividade.
Na estética, pode ser utilizada para suavizar a aparência de determinadas linhas e rugas de expressão, conforme avaliação e indicação profissional.
O resultado é temporário e varia de acordo com características individuais, região tratada, quantidade aplicada e resposta do organismo.

2. RESULTADOS ESPERADOS
Estou ciente de que:
• O resultado não é permanente;
• O efeito ocorre de forma progressiva;
• A duração varia de pessoa para pessoa;
• Pode haver necessidade de novas aplicações;
• O resultado pode não ser exatamente igual ao esperado;
• Podem ocorrer diferenças de resposta entre os lados tratados.

3. POSSÍVEIS REAÇÕES E RISCOS
Podem ocorrer:
• Dor, ardência ou sensibilidade no local;
• Vermelhidão e inchaço;
• Pequenos hematomas;
• Dor de cabeça;
• Assimetria temporária;
• Alteração temporária da expressão ou movimentação muscular;
• Queda temporária da pálpebra ou sobrancelha;
• Reações de hipersensibilidade;
• Resultado estético insatisfatório.

4. CONTRAINDICAÇÕES
Declaro que informei corretamente meu histórico de saúde, incluindo:
• Gestação ou amamentação;
• Doenças neuromusculares;
• Infecções ou inflamação na região a ser tratada;
• Alergias conhecidas ao produto;
• Uso de medicamentos relevantes;
• Procedimentos recentes na mesma região.

5. CUIDADOS PÓS-PROCEDIMENTO
Comprometo-me a seguir as orientações profissionais, incluindo evitar manipular a região, deitar-se nas primeiras horas quando orientado, e comunicar quaisquer sinais de alerta.

${DECLARACAO_FINAL}`,
  },
  {
    type: "consent" as const,
    title: "Bioestimulador de colágeno",
    body: `1. DESCRIÇÃO DO PROCEDIMENTO
O procedimento consiste na aplicação de bioestimulador de colágeno por meio de injeções na região previamente avaliada, utilizando técnica adequada ao produto e à área tratada.
O objetivo é estimular a produção de colágeno pelo organismo, podendo contribuir para a melhora gradual de aspectos relacionados à firmeza, sustentação, textura e qualidade da pele.
O efeito é progressivo e varia de acordo com as características individuais, idade, condição da pele, região tratada, produto utilizado e resposta de cada organismo.

2. OBJETIVOS E EXPECTATIVAS
Fui informado(a) de que o procedimento possui finalidade estética e que não existe garantia de resultado específico.
Estou ciente de que:
• Os resultados são individuais;
• O efeito não é imediato e pode ocorrer de forma gradual;
• Poderá ser recomendada mais de uma sessão;
• A duração dos resultados varia entre indivíduos;
• Fatores individuais podem influenciar a resposta ao tratamento;
• O procedimento não interrompe o processo natural de envelhecimento.

3. POSSÍVEIS REAÇÕES E RISCOS
Fui informado(a) de que podem ocorrer reações após o procedimento, incluindo:
• Dor ou desconforto;
• Vermelhidão;
• Edema (inchaço);
• Sensibilidade;
• Hematomas;
• Coceira ou ardência;
• Assimetrias ou irregularidades temporárias;
• Endurecimento ou formação de nódulos;
• Alterações de pigmentação;
• Inflamação;
• Infecção;
• Reação de hipersensibilidade;
• Necessidade de acompanhamento ou tratamento adicional em caso de intercorrências.

4. CONTRAINDICAÇÕES
• Alergia ou hipersensibilidade conhecida aos componentes do produto;
• Infecção, inflamação, feridas ou lesões na região a ser tratada;
• Gestação ou período de amamentação, quando não houver indicação e segurança estabelecidas;
• Doenças ou condições clínicas descompensadas;
• Uso de medicamentos ou condições que aumentem significativamente o risco de sangramento;
• Realização recente de procedimentos na mesma região, quando houver necessidade de aguardar recuperação;
• Qualquer outra condição identificada durante a avaliação que possa comprometer a segurança.

5. CUIDADOS PÓS-PROCEDIMENTO
De modo geral, recomenda-se:
• Realizar a massagem conforme orientação profissional;
• Evitar exposição solar intensa e utilizar proteção solar adequada;
• Evitar calor excessivo na região tratada durante o período recomendado;
• Evitar atividades físicas intensas pelo período orientado;
• Não utilizar produtos irritantes ou realizar procedimentos estéticos na região sem autorização;
• Manter a região limpa e seguir as orientações de higiene.

${DECLARACAO_FINAL}`,
  },
  {
    type: "consent" as const,
    title: "Preenchimento labial",
    body: `1. DESCRIÇÃO
Declaro que fui informada(o) de que o preenchimento labial é um procedimento estético minimamente invasivo, realizado por meio da aplicação de ácido hialurônico, substância biocompatível e absorvível, com o objetivo de proporcionar volume, melhorar o contorno, promover hidratação, corrigir assimetrias e harmonizar a região dos lábios.
Estou ciente de que a quantidade de produto e a técnica utilizada serão determinadas de acordo com minha avaliação individual, anatomia e objetivos estéticos.
Compreendo que os resultados são individuais, variam de pessoa para pessoa e não podem ser garantidos, podendo haver necessidade de reavaliação ou complementação.

2. POSSÍVEIS REAÇÕES ADVERSAS E EFEITOS COLATERAIS
Fui esclarecida(o) de que, apesar de ser considerado um procedimento seguro quando realizado por profissional habilitado, o preenchimento labial apresenta riscos e possíveis intercorrências, incluindo:
• Dor, sensibilidade e desconforto local;
• Inchaço (edema);
• Vermelhidão e hematomas;
• Pequenos sangramentos;
• Assimetria temporária ou persistente;
• Formação de nódulos ou irregularidades;
• Reações inflamatórias ou alérgicas;
• Infecção local;
• Reativação de herpes labial;
• Migração do produto;
• Efeito estético insatisfatório;
• Complicações vasculares, incluindo compressão ou obstrução de vasos sanguíneos, podendo ocasionar isquemia, sofrimento e necrose tecidual.
Estou ciente de que, embora raras, podem ocorrer complicações graves, que exigem atendimento e intervenção imediatos.

3. CONTRAINDICAÇÕES
Declaro que informei corretamente à profissional sobre meu histórico de saúde, uso de medicamentos, alergias e procedimentos estéticos anteriores.
Comprometo-me a comunicar qualquer condição relevante, incluindo:
• Gravidez ou amamentação;
• Doenças autoimunes ou condições imunológicas;
• Distúrbios de coagulação;
• Uso de anticoagulantes ou medicamentos que alterem a coagulação;
• Alergias conhecidas;
• Herpes labial recorrente;
• Infecções, feridas ou processos inflamatórios na região;
• Preenchimentos anteriores, inclusive permanentes;
• Outras condições de saúde relevantes.

4. ORIENTAÇÕES PÓS-PROCEDIMENTO
Comprometo-me a seguir corretamente as orientações fornecidas, incluindo:
• Evitar manipular ou pressionar os lábios;
• Evitar exposição solar intensa;
• Evitar bebidas muito quentes no período orientado;
• Comunicar dor intensa ou progressiva e outros sinais de alerta.

5. RESULTADOS
Estou ciente de que a resposta ao tratamento é individual e que os resultados podem variar.
Fui informado(a) de que poderá haver necessidade de novas sessões, conforme avaliação do profissional responsável.

${DECLARACAO_FINAL}`,
  },
] as const;

export const DEFAULT_TERM_TEMPLATES = [
  {
    type: "consent" as const,
    title: "Termo de consentimento de procedimento",
    body: `Eu, {nome}, portador(a) do CPF {cpf}, telefone {telefone}, declaro ter sido informada(o) sobre o procedimento estético proposto, seus benefícios, riscos, cuidados e possíveis efeitos adversos.

Autorizo a realização do procedimento na data de {data}, comprometendo-me a seguir as orientações profissionais.

Declaro que as informações de saúde fornecidas são verdadeiras.

Profissional responsável: {profissional}
Registro profissional: {registro}`,
  },
  DEFAULT_IMAGE_USE_TEMPLATE,
  DEFAULT_LGPD_TEMPLATE,
];

export type ProcedureLibraryItem = (typeof PROCEDURE_TERM_LIBRARY)[number];
