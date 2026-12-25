import type { ContentBlock } from "@/lib/types";

// ---------------------------------------------------------------------------
// Segment Solutions (Section 2)
// ---------------------------------------------------------------------------

export interface SegmentSolution {
  id: string;
  tabLabel: string;
  title: string;
  paragraphs: string[];
  description: string; // Condensed single paragraph for SegmentShowcase
  image: string;
  imageAlt: string;
}

export const SEGMENT_SOLUTIONS: SegmentSolution[] = [
  {
    id: "comercial-varejo",
    tabLabel: "Comercial",
    title: "Lojas, escritórios e showrooms",
    description:
      "Tempo é receita. O Steel Frame reduz o prazo em 50–70%, antecipando o retorno sobre o investimento. Paredes internas reposicionáveis permitem que o layout acompanhe a vida do negócio. Construção silenciosa e limpa, viável até em shoppings e centros comerciais em operação.",
    paragraphs: [
      "Para o varejo e para operações comerciais, tempo é receita. Cada mês a mais de obra é um mês a menos de faturamento. O Steel Frame reduz o prazo de construção em 50% a 70% comparado à alvenaria tradicional, o que significa que a operação começa antes, o ponto comercial gera receita mais cedo e o retorno sobre o investimento se antecipa.",
      "Além da velocidade, o sistema oferece flexibilidade de layout que acompanha a vida do negócio. Paredes internas em LSF são reposicionáveis com intervenções mínimas, sem quebra e sem entulho. Para operações de varejo que mudam de configuração com frequência, para showrooms que se adaptam a cada temporada ou para escritórios que precisam crescer sem mudar de endereço, essa flexibilidade é um diferencial operacional real.",
      "A construção a seco também é silenciosa e limpa, o que permite executar obras em empreendimentos já ocupados, como shoppings e centros comerciais, sem comprometer o funcionamento das operações vizinhas.",
    ],
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Escritório moderno com design corporativo",
  },
  {
    id: "industrial",
    tabLabel: "Industrial",
    title: "Galpões, centros de distribuição e áreas técnicas",
    description:
      "Estrutura mais leve, que reduz a carga na fundação, a confirmar no projeto. Modularidade que permite expansão futura com intervenções mínimas. Sistemas híbridos com aço laminado para vãos amplos e cargas pesadas.",
    paragraphs: [
      "No contexto industrial, a equação é direta: quanto mais rápido o galpão fica pronto, mais cedo ele opera. O LSF entrega essa velocidade com um benefício adicional: a estrutura mais leve reduz a carga na fundação, a confirmar no projeto. Como referência, a parede externa pronta pesa cerca de 44 kg por m² em Steel Frame e cerca de 180 kg por m² em bloco cerâmico de 14 cm com reboco.",
      "Para centros de distribuição e áreas logísticas, a modularidade do sistema é outro fator relevante. A estrutura pode ser projetada para expansão futura, permitindo que o espaço cresça junto com a operação sem a necessidade de intervenções pesadas na estrutura original. A previsibilidade do processo industrializado também importa em projetos industriais, onde atrasos no cronograma se traduzem diretamente em prejuízo operacional.",
      "Para projetos de maior porte ou com exigências estruturais específicas, como vãos livres amplos ou cargas pesadas, a Berkahn trabalha com sistemas híbridos que combinam LSF com aço laminado e concreto armado, mantendo a eficiência do processo industrializado onde ele é mais vantajoso.",
    ],
    image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Galpão industrial moderno",
  },
  {
    id: "temporarias",
    tabLabel: "Temporárias",
    title: "Estandes, eventos e canteiros de obra",
    description:
      "Montagem rápida, desmontagem limpa e custo compatível com o período de uso. Qualidade construtiva de edificação permanente em estrutura temporária. Perfis 100% recicláveis e reutilizáveis em novos projetos, com custo-benefício superior a contêineres.",
    paragraphs: [
      "Construções temporárias precisam de três coisas: montagem rápida, desmontagem sem destruição e custo que faça sentido para o período de uso. O Steel Frame atende às três.",
      "A montagem de estruturas em LSF é significativamente mais rápida do que em alvenaria ou em sistemas de contêiner adaptado, e o resultado final tem qualidade construtiva de edificação permanente. Isso faz diferença para escritórios de canteiro de obra que precisam funcionar por meses, para estandes de eventos que representam a imagem de uma marca ou para estruturas temporárias em operações industriais.",
      "O reaproveitamento é outro diferencial. Os perfis de aço galvanizado podem ser desmontados e reutilizados em outras estruturas, e os componentes que eventualmente sobram são 100% recicláveis. Na conta final, o custo-benefício de uma estrutura temporária em LSF tende a ser superior ao de alternativas como contêineres ou construção convencional, especialmente quando se considera a possibilidade de reuso.",
    ],
    image: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Estrutura temporária para evento corporativo",
  },
  {
    id: "reformas-corporativas",
    tabLabel: "Reformas",
    title: "Ampliação de fábricas e retrofit comercial",
    description:
      "Estrutura leve, que facilita ampliar o prédio existente, com avaliação de engenheiro sobre a laje e a fundação. Construção a seco elimina poeira e entulho que paralisam operações. Cronograma integrado aos turnos e restrições operacionais do cliente.",
    paragraphs: [
      "Reformar ou ampliar uma operação em funcionamento é um desafio que vai além da engenharia. Envolve manter a produção rodando, minimizar o impacto nos funcionários e nos clientes, e cumprir prazos que geralmente são definidos por necessidades operacionais.",
      "O Steel Frame é particularmente vantajoso nesse cenário. A estrutura leve facilita ampliar sobre construções existentes, e um engenheiro avalia antes se a laje e a fundação precisam de reforço. A construção a seco elimina a poeira e o entulho que paralisam operações. E a velocidade de montagem reduz o período de transtorno ao mínimo.",
      "A Berkahn executa reformas e expansões corporativas com planejamento integrado à operação do cliente. O cronograma é construído levando em conta turnos, períodos de menor movimento e restrições operacionais, de modo que a obra cause o menor impacto possível no negócio.",
    ],
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Edifício corporativo em renovação",
  },
];

// ---------------------------------------------------------------------------
// Transparency Blocks (Section 4)
// ---------------------------------------------------------------------------

export const COMERCIAL_TRANSPARENCY_BLOCKS: ContentBlock[] = [
  {
    title: "Limitação de pavimentos.",
    description:
      "Em sua configuração pura, o LSF é mais indicado para edificações de até 5 pavimentos. Projetos acima desse porte são viabilizados com sistemas híbridos que combinam o Steel Frame com aço laminado ou concreto armado. A Berkahn projeta e executa essas soluções híbridas, utilizando o LSF onde ele é mais vantajoso e complementando com outros sistemas onde a demanda estrutural exige.",
  },
  {
    title: "Revestimentos pesados.",
    description:
      "Assim como no contexto residencial, acabamentos de alta densidade como pedras naturais ou cerâmicas pesadas requerem soluções específicas de distribuição de carga. No contexto corporativo, onde a fachada muitas vezes é parte da identidade da marca, esse planejamento é feito desde a concepção do projeto para garantir que a estética seja plenamente atendida pela especificação estrutural.",
  },
  {
    title: "Planejamento detalhado.",
    description:
      "O LSF exige que todas as decisões de projeto sejam tomadas antes da fabricação dos componentes. Cada definição entra no projeto antes de qualquer peça ser produzida. Para empresas acostumadas ao planejamento rigoroso, isso é natural. Para projetos onde o escopo muda constantemente, pode exigir uma disciplina de definição maior, que no final garante obra dentro do orçamento e do prazo.",
  },
  {
    title: "Custo inicial de materiais.",
    description:
      "Em algumas regiões e configurações, o custo unitário dos materiais do LSF pode ser superior ao da alvenaria convencional. Essa análise, no entanto, precisa considerar o custo total da obra: fundações mais simples, prazo reduzido, desperdício mínimo e menos retrabalho. Quando se olha para o custo total de propriedade, incluindo eficiência energética durante a operação, o LSF tende a ser mais econômico no médio e longo prazo.",
  },
];

// ---------------------------------------------------------------------------
// Metrics / ROI Cards (Section 5)
// ---------------------------------------------------------------------------

export interface MetricCard {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
  description: string;
  isText?: boolean;
  textValue?: string;
  image?: string;
  imageAlt?: string;
}

export const COMERCIAL_METRICS: MetricCard[] = [
  {
    value: 70,
    prefix: "",
    suffix: "%",
    label: "50% a 70% mais rápido",
    description:
      "Comparado à construção convencional. Cada mês antecipado é um mês a mais de operação.",
    image: "/images/galeria/projeto-30.webp",
    imageAlt: "Estrutura Steel Frame em montagem, vista interna das treliças",
  },
  {
    value: 5,
    prefix: "<",
    suffix: "%",
    label: "Menos de 5% de desperdício",
    description:
      "Contra 25% a 30% da alvenaria. Processo industrializado com controle real de materiais.",
    image: "/images/galeria/projeto-12.webp",
    imageAlt: "Estrutura Steel Frame pré-fabricada com precisão industrial",
  },
  {
    value: 40,
    prefix: "",
    suffix: "%",
    label: "Até 40% de economia",
    description:
      "No consumo de energia para aquecimento e refrigeração durante a vida útil do imóvel.",
    image: "/images/galeria/projeto-20.webp",
    imageAlt: "Isolamento térmico com lã mineral em paredes Steel Frame",
  },
  {
    value: 0,
    isText: true,
    textValue: "Previsibilidade",
    label: "Previsibilidade industrial",
    description:
      "Peças fabricadas sob medida, desperdício mínimo e cronograma definido. O orçamento que se apresenta é o que se cumpre.",
    image: "/images/Others/comercial_steel_frame.webp",
    imageAlt: "Projeto comercial Steel Frame finalizado",
  },
];

// ---------------------------------------------------------------------------
// Contact form project types (Section 7)
// ---------------------------------------------------------------------------

export const COMERCIAL_FORM_PROJECT_TYPES = [
  { value: "comercial", label: "Comercial" },
  { value: "industrial", label: "Industrial" },
  { value: "temporaria", label: "Construção temporária" },
  { value: "reforma-expansao", label: "Reforma ou expansão" },
] as const;

