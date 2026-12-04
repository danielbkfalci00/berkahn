// Types do pipeline de analytics (GA4 + GSC) consumidos pelo /admin/analytics

// ============================================
// Raw data shapes (mirror dos scripts/analytics/fetch-*)
// ============================================

export interface Ga4Source {
  label: string;
  sessions: number;
  users: number;
  pctOfTotal: number;
}

export interface Ga4PageRow {
  path: string;
  slug: string;
  pageviews: number;
  users: number;
  avgEngagementTime: number;
  // Métricas adicionadas no Sprint 2 (fetch-ga4 retorna 0 quando não disponível)
  bounceRate?: number; // 0-100 (pct)
  engagedSessions?: number;
  engagementRate?: number; // 0-100 (pct)
  sessions?: number;
  newUsers?: number;
  // Enriched fields (preenchidos pelo client após join com Supabase)
  title?: string;
  category?: string | null;
  momText?: string;
}

// ============================================
// Performance de post — usado pelo Ato 3
// ============================================

export type PostStatus = "engaged" | "rising" | "cold" | "abandoned" | "neutral";

export interface PostMeta {
  slug: string;
  title: string;
  category: string;
  readTimeMin: number;
  publishedAt: string | null;
}

export interface PostPerformance {
  slug: string;
  title: string;
  category: string;
  readTimeMin: number;
  ageInDays: number | null;
  pageviews: number;
  pageviewsPrev: number | null;
  pageviewsMoMPct: number | null;
  pageviewsSparkline: number[]; // últimos N meses (cresce com o tempo)
  users: number;
  avgEngagementTime: number;
  bounceRate: number | null;
  engagementRate: number | null;
  retentionPct: number;
  status: PostStatus;
}

export interface Ga4Device {
  device: string;
  users: number;

  pctOfTotal: number;
}

export interface Ga4ArticleProgress {
  available: boolean;
  reason?: string;
  rows: Array<{
    slug: string;
    percent: number;
    count: number;
  }>;
}


export interface Ga4Area {
  area: string;
  pageviews: number;
  pctOfTotal: number;
}

export interface Ga4Event {
  name: string;
  count: number;
  topPages?: string;
}

export interface Ga4WhatsAppBreakdown {
  available: boolean;
  rows: { pagePath: string; ctaLocation: string; clicks: number }[];
  reason?: string;
}

export interface Ga4Data {
  users: number;
  sessions: number;
  pageviews: number;
  engagementRate: number; // 0-100 (pct)
  avgSessionDuration: number; // seconds
  topPages: Ga4PageRow[];
  topSources: Ga4Source[];
  byDevice: Ga4Device[];
  byArea: Ga4Area[];
  events: Ga4Event[];
  eventsAvailable?: boolean;
  whatsappBreakdown?: Ga4WhatsAppBreakdown;
  period: { startDate: string; endDate: string };
  articleProgress?: Ga4ArticleProgress;
  eventsAvailability?: { available: boolean; reason?: string };
  pageCoverage?: { limit: number; rowsReturned: number; possiblyTruncated: boolean };
}

export interface GscQuery {
  query: string;
  clicks: number;
  impressions: number;
  ctr: number; // 0-100 (pct)
  position: number;
}

export interface GscPage {
  page: string;
  slug: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  title?: string;
  category?: string | null;
}

export interface GscDelta {
  query: string;
  clicksCurrent: number;
  clicksPrevious: number;
  clicksDelta: number;
  currentMissing?: boolean;
}

export interface GscIndexation {
  url: string;
  slug: string;
  title?: string;
  verdict: string;
  coverageState: string;
  indexingState?: string;
  lastCrawlTime: string | null;
  googleCanonical?: string | null;
  userCanonical?: string | null;
  statusLabel?: string;
  error?: string;
}

export interface GscData {
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  topQueries: GscQuery[];
  topPages: GscPage[];
  risingQueries: GscDelta[];
  fallingQueries: GscDelta[];
  indexation: GscIndexation[];
  period: { startDate: string; endDate: string };
  queryCoverage?: { limit: number; rowsReturned: number; possiblyTruncated: boolean; minImpressions: number };
}

// ============================================
// Context object (gerado pelo orquestrador)
// ============================================

export interface SummaryItem {
  text: string;
}

export interface Insight {
  position: number;
  text: string;
  evidence?: string;
  confidence?: "moderate" | "high";
  impact?: number;
}

export interface ActionItem {
  text: string;
}

export type AdminDataResult<T> =
  | { status: "ok"; data: T }
  | { status: "unavailable"; reason: string };

export interface SnapshotComparability {
  ga4MoM: boolean;
  gscMoM: boolean;
  reason?: string;
}

export interface SnapshotSourceProvenance {
  status: "available" | "partial" | "unavailable";
  reason?: string;
  origin: "api" | "fixture";
  collectedAt: string;
  dataThrough: string;
  completeness: "partial" | "closed";
  lagDays?: number | null;
  comparisonStatus?: "available" | "unavailable";
  comparisonReason?: string;
}

// ============================================
// Sistema de tarefas (Sprint 7) — tabela analytics_tasks
// ============================================

export type TaskPriority = "p0" | "p1" | "p2";
export type TaskStatus = "open" | "done";

/** Espelha a tabela `analytics_tasks` (snake_case direto do Supabase). */
export interface AnalyticsTask {
  id: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  sort_order: number;
  source: "system" | "manual";
  origin_signal: string | null;
  completion_note: string | null;
  completed_by: string | null;
  completed_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  pauta_id: string | null;
  evidence: Record<string, unknown>;
  approval_status: "pendente" | "aprovada" | "rejeitada";
}

export type LeadStatus =
  | "novo"
  | "em_contato"
  | "qualificado"
  | "proposta_enviada"
  | "proposta_execucao"
  | "on_hold_projeto"
  | "convertido"
  | "berkahn_obra"
  | "desqualificado";

export type AdminRole = "owner" | "comercial" | "conteudo" | "viewer";

export interface AdminMembership {
  id: string;
  nome: string;
  email: string | null;
  role: AdminRole;
  ativo: boolean;
  recebe_leads: boolean;
  notificar_novos_leads: boolean;
  notificar_acoes_vencidas: boolean;
}

export type LeadChannel = "form" | "whatsapp" | "telefone" | "email" | "indicacao" | "manual";
export type LeadSegment = "residencial" | "comercial" | "nao_definido";
export type LeadPriority = "normal" | "alta" | "urgente";

export interface LeadResponsible {
  id: string;
  nome: string;
  ativo: boolean;
  ordem: number;
  user_id?: string | null;
  email?: string | null;
  role?: AdminRole;
  recebe_leads?: boolean;
  notificar_novos_leads?: boolean;
  notificar_acoes_vencidas?: boolean;
}

export interface LeadArtifact {
  id: string;
  lead_id: string;
  tipo: "drive_folder" | "external_link" | "upload";
  estado: "pending" | "ready";
  nome: string;
  external_url: string | null;
  storage_bucket: string | null;
  storage_path: string | null;
  mime_type: string | null;
  size_bytes: number | null;
  criado_em: string;
}

export interface AnalyticsLead {
  id: string;
  nome: string;
  email: string | null;
  telefone: string | null;
  telefone_normalizado: string | null;
  segmento: LeadSegment;
  mensagem: string | null;
  canal: LeadChannel;
  status: LeadStatus;
  prioridade: LeadPriority;
  responsavel_id: string | null;
  responsavel: Pick<LeadResponsible, "id" | "nome"> | null;
  resumo_status: string | null;
  resumo_status_em: string | null;
  tags?: string[];
  artifact_count: number;
  tipo_projeto: string | null;
  area_obra_m2?: number | null;
  terreno_adquirido?: string | null;
  empresa: string | null;
  cargo: string | null;
  pagina_origem: string | null;
  landing_page: string | null;
  referrer: string | null;
  slug_origem: string | null;
  cta_location: string | null;
  utm: Record<string, string | undefined>;
  post_id: string | null;
  pauta_id: string | null;
  visualizado_em: string | null;
  ultimo_contato_em: string | null;
  proxima_acao_em: string | null;
  motivo_desqualificacao: string | null;
  qualificado_em: string | null;
  desqualificado_em: string | null;
  convertido_em: string | null;
  arquivado_em: string | null;
  anonimizado_em: string | null;
  /** Opcionais: só o detalhe do lead seleciona (painel LGPD do owner). */
  retencao_excecao?: boolean;
  retencao_excecao_motivo?: string | null;
  origem_legado: string | null;
  importado_em: string | null;
  sheet_sync_status: "pendente" | "sincronizado" | "falhou";
  sheet_sync_tentativas: number;
  sheet_sync_error: string | null;
  criado_em: string;
}

export interface SnapshotContext {
  generatedDate: string;
  generatedAt: string;
  monthLabel: string;
  monthSlug: string; // "YYYY-MM"
  periodStart: string;
  periodEnd: string;
  ga4: Ga4Data & {
    usersMoMText?: string;
    usersMoMPct?: number;
    sessionsMoMText?: string;
    sessionsMoMPct?: number;
    pageviewsMoMText?: string;
    pageviewsMoMPct?: number;
    engagementRateMoMText?: string;
    engagementRateMoMPct?: number;
    avgSessionDurationMoMText?: string;
    avgSessionDurationMoMPct?: number;
  };
  gsc: GscData & {
    clicksMoMText?: string;
    clicksMoMPct?: number;
    impressionsMoMText?: string;
    impressionsMoMPct?: number;
    ctrMoMText?: string;
    ctrMoMPct?: number;
    positionMoMText?: string;
    positionMoMPct?: number;
  };
  indexation: GscIndexation[];
  indexedCount: number;
  totalArticles: number;
  topArticle: { title: string; slug: string };
  summary: SummaryItem[];
  insights: Insight[];
  actionsP0: ActionItem[];
  actionsP1: ActionItem[];
  actionsP2: ActionItem[];
  topAction: ActionItem;
  ga4PropertyId: string;
  gscSiteUrl: string;

  /** Regra de comparabilidade e proveniência gravadas no momento da coleta. */
  comparability?: SnapshotComparability;
  reportMode?: "partial" | "closed";
  sources?: {
    ga4: SnapshotSourceProvenance;
    gsc: SnapshotSourceProvenance;
    indexation: SnapshotSourceProvenance;
  };

  // Mês parcial. Ausentes nos snapshots gerados antes do suporte a parcial
  // (2026-02 a 2026-06) — `partial === undefined` é falsy, então basta
  // `if (ctx.partial)` sem guard extra.
  /** True quando o mês ainda não fechou e a janela foi cortada no lag do GSC. */
  partial?: boolean;
  daysCovered?: number;
  daysInMonth?: number;
  /** Último dia com dado consolidado (= periodEnd). */
  asOfDate?: string;
  gscLagDays?: number | null;
  /** Janela do mês anterior usada no MoM — equivalente em dias quando parcial. */
  prevPeriodStart?: string;
  prevPeriodEnd?: string;
  prevDaysCovered?: number | null;
  /** "2026-07-01 a 2026-07-26 (parcial, 26 de 31 dias)" */
  periodoAnaliseLabel?: string;
}

// ============================================
// Supabase row shape
// ============================================

export interface AnalyticsSnapshot {
  month: string; // "YYYY-MM-DD" (first of month)
  ga4_data: Ga4Data;
  gsc_data: GscData;
  ga4_prev: Ga4Data | null;
  gsc_prev: GscData | null;
  context: SnapshotContext;
  generated_at: string;
}

// ============================================
// UI shapes (dashboard components)
// ============================================

export type DeltaDirection = "up" | "down" | "flat";

export interface KpiCardData {
  label: string;
  value: string; // formatado
  rawValue: number;
  delta?: {
    direction: DeltaDirection;
    text: string;
    pct: number;
  };
  sparkline?: number[]; // valores ao longo dos últimos N meses
  description?: string;
  goal?: {
    /** "de 421 (76%)" */
    label: string;
    pct: number;
    color: string;
    /** "meta = média 3m × 1.30" */
    formula?: string;
    basedOnMonths?: number;
  };
}

export interface TrendPoint {
  monthSlug: string;
  monthLabel: string;
  users: number;
  sessions: number;
  pageviews: number;
  clicks: number;
  impressions: number;
  /** Mês ainda aberto: o ponto cobre menos dias que os anteriores. */
  partial?: boolean;
}

export interface TopQueryWithTrend extends GscQuery {
  trend?: number[]; // clicks nos últimos N meses
}
