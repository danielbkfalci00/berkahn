import {
  Project,
  ProjectCategory,
  ProjectCategoryInfo,
  ProjectSpecification,
  ProjectSegment,
  SEGMENTS
} from '@/types/project';

// Re-exportar SEGMENTS para uso em componentes
export { SEGMENTS };

// Categorias de projetos (novo sistema por segmento)
export const PROJECT_CATEGORIES: ProjectCategoryInfo[] = [
  {
    id: 'residencial',
    name: 'Residencial',
    namePlural: 'Residenciais',
    description: 'Casas, chalés e moradias personalizadas com design exclusivo.',
  },
  {
    id: 'comercial',
    name: 'Comercial',
    namePlural: 'Comerciais',
    description: 'Lojas, showrooms e espaços de varejo modernos.',
  },
  {
    id: 'industrial',
    name: 'Industrial',
    namePlural: 'Industriais',
    description: 'Galpões, fábricas e centros de distribuição.',
  },
  // TEMPORÁRIO: Categoria corporativa ocultada até disponibilização de projetos
  // {
  //   id: 'corporativo',
  //   name: 'Corporativo',
  //   namePlural: 'Corporativos',
  //   description: 'Franquias, escritórios e estabelecimentos de saúde.',
  // },
];

// Especificações padrão para os modelos
export const MODEL_SPECIFICATIONS: ProjectSpecification[] = [
  { id: 'mao-obra', category: 'Execução', name: 'Mão de obra' },
  { id: 'chassi-lsf', category: 'Estrutura', name: 'Chassi em LSF' },
  { id: 'estrutura-lsf', category: 'Estrutura', name: 'Estrutura LSF' },
  { id: 'laje-seca', category: 'Estrutura', name: 'Laje seca em placa cimentícia' },
  { id: 'telhado-pir', category: 'Cobertura', name: 'Telhado termoacústico em PIR' },
  { id: 'sistema-pluvial', category: 'Cobertura', name: 'Sistema pluvial' },
  { id: 'fechamentos-externos', category: 'Fechamentos', name: 'Fechamentos externos de paredes em termosiding' },
  { id: 'esquadrias', category: 'Esquadrias', name: 'Esquadrias linha Suprema com vidro temperado' },
  { id: 'instalacoes', category: 'Infraestrutura', name: 'Instalações complementares (elétrica, hidráulica e ar condicionado)' },
  { id: 'fechamentos-wpc', category: 'Acabamentos', name: 'Fechamentos internos de paredes em WPC nas áreas secas' },
  { id: 'fechamentos-pvc', category: 'Acabamentos', name: 'Fechamentos internos de paredes em PVC decorativo no banheiro' },
  { id: 'forro-wpc', category: 'Acabamentos', name: 'Fechamentos internos de forros em WPC' },
  { id: 'impermeabilizacao', category: 'Acabamentos', name: 'Impermeabilização' },
  { id: 'rodape', category: 'Acabamentos', name: 'Rodapé' },
  { id: 'piso-vinilico', category: 'Acabamentos', name: 'Piso vinílico' },
  { id: 'portas-internas', category: 'Acabamentos', name: 'Portas internas' },
  { id: 'cortina', category: 'Acabamentos', name: 'Cortina' },
  { id: 'loucas-metais', category: 'Acabamentos', name: 'Louças e metais' },
  { id: 'marcenaria', category: 'Mobiliário', name: 'Marcenaria' },
  { id: 'acabamentos-eletricos', category: 'Acabamentos', name: 'Acabamentos de luminárias e interruptores' },
  { id: 'eletrodomesticos', category: 'Mobiliário', name: 'Eletrodomésticos (Cooktop e depurador)' },
];

// ============================================
// PROJETOS
// ============================================

export const PROJECTS: Project[] = [
  // ============================================
  // PROJETOS PRONTOS - RESIDENCIAIS (3 ATIVOS)
  // ============================================

  // Casa de Campo
  {
    id: 'res-casa-campo-01',
    slug: 'casa-de-campo',
    name: 'Casa de Campo',
    category: 'residencial',
    subtype: 'casa',
    tagline: 'Refúgio rural com conforto moderno',
    description: `Casa de campo em Light Steel Frame projetada para proporcionar o equilíbrio perfeito entre vida rural e conforto contemporâneo. Arquitetura que valoriza a integração com a natureza através de amplas aberturas e varandas generosas.

O sistema construtivo Steel Frame garante execução rápida, excelente isolamento térmico e baixa manutenção, ideal para propriedades rurais e de lazer.`,
    heroImage: '/images/Services/projetos-prontos/Casa-de-campo/casa-de-campo-hero.webp',
    cardImage: '/images/Services/projetos-prontos/Casa-de-campo/casa-de-campo-hero.webp',
    area: {
      builtArea: 120.00,
      minLotWidth: 15.0,
      minLotLength: 20.0,
      buildWidth: 10.0,
      buildLength: 12.0,
    },
    features: {
      bedrooms: 2,
      bathrooms: 2,
      suites: 1,
      kitchens: 1,
      livingRooms: 1,
      diningRooms: 1,
      laundries: 1,
      garages: 1,
    },
    gallery: [
      { src: '/images/Services/projetos-prontos/Casa-de-campo/casa-de-campo-hero.webp', alt: 'Casa de Campo - Fachada principal', type: 'exterior' },
      { src: '/images/Services/projetos-prontos/Casa-de-campo/casa-de-campo-02.webp', alt: 'Casa de Campo - Vista alternativa', type: 'exterior' },
    ],
    floorPlans: [],
    models: [],
    specifications: [],
    highlights: [
      'Integração com a natureza',
      'Varanda ampla',
      'Isolamento térmico superior',
      'Baixa manutenção',
    ],
    constructionTime: '60-90 dias',
    warranty: '5 anos',
  },

  // Chalé
  {
    id: 'res-chale-01',
    slug: 'chale',
    name: 'Chalé',
    category: 'residencial',
    subtype: 'chale',
    tagline: 'Design A-frame contemporâneo',
    description: `Chalé estilo nórdico A-frame em Light Steel Frame, perfeito para regiões serranas e climas frios. O design icônico combina eficiência estrutural com estética marcante, criando um refúgio acolhedor integrado à paisagem.

Interior otimizado com pé-direito alto, ambientes integrados e acabamentos em madeira que proporcionam sensação de aconchego e conexão com a natureza.`,
    heroImage: '/images/Services/projetos-prontos/Chalé/chale-hero.webp',
    cardImage: '/images/Services/projetos-prontos/Chalé/chale-hero.webp',
    area: {
      builtArea: 65.00,
      minLotWidth: 10.0,
      minLotLength: 15.0,
      buildWidth: 6.5,
      buildLength: 10.0,
    },
    features: {
      bedrooms: 1,
      bathrooms: 1,
      suites: 1,
      kitchens: 1,
      livingRooms: 1,
      diningRooms: 0,
      laundries: 0,
      garages: 0,
    },
    gallery: [
      { src: '/images/Services/projetos-prontos/Chalé/chale-hero.webp', alt: 'Chalé A-frame - Fachada externa', type: 'exterior' },
      { src: '/images/Services/projetos-prontos/Chalé/chale_interior_1.webp', alt: 'Chalé - Interior sala', type: 'interior' },
      { src: '/images/Services/projetos-prontos/Chalé/chale_interior_2.webp', alt: 'Chalé - Área de estar', type: 'interior' },
      { src: '/images/Services/projetos-prontos/Chalé/chale_interior_3.webp', alt: 'Chalé - Quarto', type: 'interior' },
      { src: '/images/Services/projetos-prontos/Chalé/chale_interior_4.webp', alt: 'Chalé - Detalhes internos', type: 'interior' },
    ],
    floorPlans: [],
    models: [],
    specifications: [],
    highlights: [
      'Design A-frame icônico',
      'Excelente isolamento térmico',
      'Pé-direito alto',
      'Acabamentos em madeira',
      'Ideal para serra',
    ],
    constructionTime: '45-60 dias',
    warranty: '5 anos',
  },

  // Loft
  {
    id: 'res-loft-01',
    slug: 'loft',
    name: 'Loft',
    category: 'residencial',
    subtype: 'loft',
    tagline: 'Espaço compacto e funcional',
    description: `Loft moderno em Steel Frame que maximiza cada metro quadrado com design inteligente e funcional. Ambiente integrado com conceito open space, ideal para solteiros, casais ou como espaço de hospedagem em propriedades rurais.

Construção rápida e eficiente, com acabamentos contemporâneos e flexibilidade de layout para diferentes necessidades.`,
    heroImage: '/images/Services/projetos-prontos/Loft/loft-hero.webp',
    cardImage: '/images/Services/projetos-prontos/Loft/loft-hero.webp',
    area: {
      builtArea: 35.00,
      minLotWidth: 6.0,
      minLotLength: 8.0,
      buildWidth: 5.0,
      buildLength: 7.0,
    },
    features: {
      bedrooms: 1,
      bathrooms: 1,
      suites: 0,
      kitchens: 1,
      livingRooms: 1,
      diningRooms: 0,
      laundries: 0,
      garages: 0,
    },
    gallery: [
      { src: '/images/Services/projetos-prontos/Loft/loft-hero.webp', alt: 'Loft - Fachada principal', type: 'exterior' },
      { src: '/images/Services/projetos-prontos/Loft/loft-01.webp', alt: 'Loft - Vista interna 1', type: 'interior' },
      { src: '/images/Services/projetos-prontos/Loft/loft-02.webp', alt: 'Loft - Vista interna 2', type: 'interior' },
      { src: '/images/Services/projetos-prontos/Loft/loft-03.webp', alt: 'Loft - Vista interna 3', type: 'interior' },
      { src: '/images/Services/projetos-prontos/Loft/loft-04.webp', alt: 'Loft - Vista interna 4', type: 'interior' },
      { src: '/images/Services/projetos-prontos/Loft/loft-05.webp', alt: 'Loft - Vista interna 5', type: 'interior' },
      { src: '/images/Services/projetos-prontos/Loft/loft-06.webp', alt: 'Loft - Vista interna 6', type: 'interior' },
    ],
    floorPlans: [],
    models: [],
    specifications: [],
    highlights: [
      'Design compacto e funcional',
      'Conceito open space',
      'Construção ultra-rápida',
      'Versátil e moderno',
      'Baixo custo',
    ],
    constructionTime: '30-45 dias',
    warranty: '5 anos',
  },

];

// ============================================
// FUNÇÕES UTILITÁRIAS
// ============================================

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find(p => p.slug === slug);
}

export function getProjectsByCategory(category: ProjectCategory): Project[] {
  return PROJECTS.filter(p => p.category === category);
}

export function getProjectsBySegment(segment: ProjectSegment): Project[] {
  return PROJECTS.filter(p => p.category === segment);
}

export function getAllProjectSlugs(): string[] {
  return PROJECTS.map(p => p.slug);
}

export function getCategoryInfo(category: ProjectCategory): ProjectCategoryInfo | undefined {
  return PROJECT_CATEGORIES.find(c => c.id === category);
}

export function getSpecificationName(specId: string): string {
  const spec = MODEL_SPECIFICATIONS.find(s => s.id === specId);
  return spec?.name || specId;
}

export function getProjectCountBySegment(segment: ProjectSegment): number {
  return PROJECTS.filter(p => p.category === segment).length;
}
