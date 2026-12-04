"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Archive, ChevronLeft, ChevronRight, Clock3, ExternalLink,
  FileText, FolderOpen, GripVertical, LayoutList, Link2, Mail, MessageCircle,
  ChevronDown, Phone, Plus, RefreshCw, SlidersHorizontal, Trash2, Upload, UserRound, X,
} from "lucide-react";
import {
  DndContext, KeyboardSensor, PointerSensor, closestCenter, useDraggable,
  useDndMonitor, useDroppable, useSensor, useSensors, type DragEndEvent,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import {
  cancelLeadUpload,
  createLeadExternalArtifact,
  createManualLead,
  deleteLeadArtifact,
  finalizeLeadUpload,
  findLeadDuplicates,
  getLeadPreview,
  getLeadArtifactUrl,
  markLeadViewed,
  prepareLeadUpload,
  registerLeadActivity,
  registerLeadAttendance,
  updateLeadContact,
  loadLeadActivities,
  type LeadContactInput,
  setLeadArchived,
  setLeadNextAction,
  updateLeadOperations,
  setLeadTags,
  updateLeadStatus,
  type ManualLeadInput,
  type LeadPreviewDetails,
} from "@/app/admin/leads/actions";
import { FollowUpPicker, InlineSummary, LastContactChip, LeadContactEditor, PrioritySelect, ResponsibleSelect, TagEditor, TAG_SUGGESTIONS_ID } from "@/components/admin/analytics/LeadEditors";
import { createClient } from "@/lib/supabase/client";
import { normalizeLeadPhone } from "@/lib/contact";
import { commercialHref, leadHref, leadsReturnTo } from "@/lib/admin/return-to";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import type {
  AdminDataResult, AnalyticsLead, LeadArtifact, LeadPriority, LeadResponsible, LeadStatus,
} from "@/types/analytics";

const STATUS: Array<{ value: LeadStatus; label: string }> = [
  { value: "novo", label: "Novo" },
  { value: "em_contato", label: "Contato/Consulta" },
  { value: "qualificado", label: "Estimativa" },
  { value: "proposta_enviada", label: "Proposta Projeto" },
  { value: "proposta_execucao", label: "Proposta Execução" },
  { value: "on_hold_projeto", label: "On hold · projeto" },
  { value: "convertido", label: "Berkahn Projetos" },
  { value: "berkahn_obra", label: "Berkahn Obra" },
  { value: "desqualificado", label: "Perdido" },
];

// Estados que encerram o funil: sem próxima ação nem lembrete (mesma regra da RPC e do push).
const CLOSED: LeadStatus[] = ["convertido", "berkahn_obra", "desqualificado"];
const isClosed = (status: LeadStatus) => CLOSED.includes(status);

const INPUT_CLASS = "min-h-11 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm text-neutral-900 outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-200";

// Match the dashboard's operational timezone on both server and browser.
const LEAD_DATE_SHORT = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });
const LEAD_DATE_MEDIUM = new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Sao_Paulo" });

function isoToLocalInput(value?: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

function localInputToIso(value?: string): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

// No PC o card arrasta de qualquer ponto que não seja campo ou botão; no toque
// só pela alça (escondida no celular), para não brigar com a rolagem.
const NO_DRAG_SELECTOR = "input,textarea,select,button:not([data-drag-handle]),[contenteditable=true],[data-no-drag]";
class CardPointerSensor extends PointerSensor {
  static activators = [{
    eventName: "onPointerDown" as const,
    handler: ({ nativeEvent }: React.PointerEvent) => {
      if (!nativeEvent.isPrimary || nativeEvent.button !== 0) return false;
      const target = nativeEvent.target as Element | null;
      if (target?.closest("[data-drag-handle]")) return true;
      return nativeEvent.pointerType === "mouse" && !target?.closest(NO_DRAG_SELECTOR);
    },
  }];
}
const PAN_IGNORE_SELECTOR = "article,input,textarea,select,button,a,label";

type LeadOperationsPatch = Partial<Pick<LeadListItem, "prioridade" | "resumo_status" | "responsavel" | "tags">>;
type SaveOperations = (id: string, patch: LeadOperationsPatch) => Promise<boolean>;

export interface LeadKpis {
  received: number;
  new: number;
  qualified: number;
  converted: number;
  eligible: number;
}

export type LeadListItem = Pick<
  AnalyticsLead,
  "id" | "nome" | "email" | "telefone" | "status" | "prioridade" |
  "responsavel" | "resumo_status" | "tags" | "artifact_count" | "visualizado_em" | "proxima_acao_em" |
  "mensagem" | "ultimo_contato_em"
> & { tipo_captacao: "contato" | "material" };

interface LeadsQueueProps {
  initialLeads: LeadListItem[];
  allStageLeads: LeadListItem[] | null;
  total: number;
  page: number;
  pageCount: number;
  kpis: AdminDataResult<LeadKpis>;
  responsibles: LeadResponsible[];
  view: "inbox" | "kanban";
}

const EMPTY_MANUAL: ManualLeadInput = {
  nome: "",
  email: "",
  telefone: "",
  segmento: "nao_definido",
  canal: "whatsapp",
  mensagem: "",
};

export function LeadsQueue({ initialLeads, allStageLeads, total, page, pageCount, kpis, responsibles, view }: LeadsQueueProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [leads, setLeads] = useState(initialLeads);
  const [stageLeads, setStageLeads] = useState(allStageLeads);
  const [manual, setManual] = useState<ManualLeadInput>(EMPTY_MANUAL);
  const [duplicates, setDuplicates] = useState<NonNullable<Awaited<ReturnType<typeof findLeadDuplicates>>["duplicates"]>>([]);
  const [manualOpen, setManualOpen] = useState(false);
  const [confirmDuplicate, setConfirmDuplicate] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pendingLeadId, setPendingLeadId] = useState<string | null>(null);
  const statusMutationRef = useRef(false);
  const optimisticStatusRowsRef = useRef(new WeakMap<LeadListItem, symbol>());
  const [statusResult, setStatusResult] = useState<{ leadId: string; message: string; failed: boolean } | null>(null);
  const [selectedLead, setSelectedLead] = useState<LeadListItem | null>(null);
  const [preview, setPreview] = useState<
    { id: string; status: "loading" } |
    { id: string; status: "ok"; data: LeadPreviewDetails } |
    { id: string; status: "unavailable"; reason: string } | null
  >(null);
  const [disqualifying, setDisqualifying] = useState<{ id: string; reason: string } | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [pendingFilterHref, setPendingFilterHref] = useState<string | null>(null);
  const filtersToggleRef = useRef<HTMLButtonElement>(null);
  const filterPanelRef = useRef<HTMLFormElement>(null);
  const previewTriggerRef = useRef<HTMLElement | null>(null);
  const [isPending, startTransition] = useTransition();
  const currentQuery = searchParams.toString();
  const selectedLeadId = selectedLead?.id ?? null;

  useEffect(() => {
    setPendingFilterHref(null);
  }, [currentQuery]);

  function closeFilters() {
    setFiltersOpen(false);
    filtersToggleRef.current?.focus();
  }

  useEffect(() => {
    setLeads(initialLeads);
  }, [initialLeads]);

  useEffect(() => {
    setStageLeads(allStageLeads);
  }, [allStageLeads]);

  useEffect(() => {
    if (!selectedLeadId) return;
    let current = true;
    const id = selectedLeadId;
    setPreview({ id, status: "loading" });
    void getLeadPreview(id).then((result) => {
      if (current) setPreview({ id, ...result });
    }).catch(() => {
      if (current) setPreview({ id, status: "unavailable", reason: "Não foi possível carregar o contexto deste lead." });
    });
    return () => { current = false; };
  }, [selectedLeadId]);

  useEffect(() => {
    if (!filtersOpen) return;
    const panel = filterPanelRef.current;
    panel?.querySelector<HTMLInputElement>('input[name="q"]')?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeFilters();
      }
      if (event.key !== "Tab" || !panel) return;
      const controls = Array.from(panel.querySelectorAll<HTMLElement>('input:not([type="hidden"]), select, button, a[href]'));
      if (!controls.length) return;
      if (event.shiftKey && document.activeElement === controls[0]) {
        event.preventDefault();
        controls[controls.length - 1].focus();
      } else if (!event.shiftKey && document.activeElement === controls[controls.length - 1]) {
        event.preventDefault();
        controls[0].focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [filtersOpen]);

  function changeStatus(id: string, status: LeadStatus) {
    if (status === "desqualificado") {
      setDisqualifying({ id, reason: "" });
      return;
    }
    commitStatus(id, status);
  }

  function patchLeadLocally(lead: LeadListItem, patch: Partial<LeadListItem>): LeadListItem {
    const next = { ...lead, ...patch };
    const mutation = optimisticStatusRowsRef.current.get(lead);
    if (mutation) optimisticStatusRowsRef.current.set(next, mutation);
    return next;
  }

  // Ctrl+Z: cada ação do quadro empilha a função que a desfaz.
  const undoStackRef = useRef<Array<{ label: string; run: () => void }>>([]);
  const undoingRef = useRef(false);
  function pushUndo(label: string, run: () => void) {
    if (undoingRef.current) return;
    undoStackRef.current = [...undoStackRef.current.slice(-19), { label, run }];
  }
  useEffect(() => {
    if (typeof window === "undefined") return;
    function onKey(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.key.toLowerCase() !== "z") return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      const last = undoStackRef.current.at(-1);
      if (!last) return;
      event.preventDefault();
      undoStackRef.current = undoStackRef.current.slice(0, -1);
      undoingRef.current = true;
      try { last.run(); } finally { undoingRef.current = false; }
      setSuccess(`Desfeito: ${last.label}.`);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function commitStatus(id: string, status: LeadStatus, reason?: string) {
    if (statusMutationRef.current) return;
    const previous = stageLeads?.find((lead) => lead.id === id)
      ?? leads.find((lead) => lead.id === id)
      ?? (selectedLead?.id === id ? selectedLead : null);
    if (!previous) return;
    statusMutationRef.current = true;
    setStatusResult(null);
    const mutation = Symbol();
    const applyStatus = (lead: LeadListItem) => {
      if (lead.id !== id) return lead;
      const next = { ...lead, status };
      optimisticStatusRowsRef.current.set(next, mutation);
      return next;
    };
    setLeads((current) => current.map(applyStatus));
    setStageLeads((current) => current?.map(applyStatus) ?? null);
    setSelectedLead((current) => current ? applyStatus(current) : null);
    setError(null);
    setSuccess(null);
    setPendingLeadId(id);
    startTransition(async () => {
      try {
        const result = await updateLeadStatus(id, status, reason);
        if (!result.ok) throw new Error(result.error || "Não foi possível alterar a etapa.");
        setStatusResult({ leadId: id, message: `Etapa de “${previous.nome}” atualizada.`, failed: false });
        // Voltar para "Perdido" exigiria o motivo de novo; esse caso não entra na pilha.
        if (previous.status !== "desqualificado") pushUndo(`etapa de “${previous.nome}”`, () => commitStatus(id, previous.status));
        router.refresh();
      } catch (error) {
        // Server refreshes replace these rows without the optimistic token.
        // Local field changes preserve it, so rollback only undoes this request.
        const rollback = (lead: LeadListItem) => lead.id === id && lead.status === status
          && optimisticStatusRowsRef.current.get(lead) === mutation
          ? { ...lead, status: previous.status } : lead;
        setLeads((current) => current.map(rollback));
        setStageLeads((current) => current?.map(rollback) ?? null);
        setSelectedLead((current) => current ? rollback(current) : null);
        const detail = error instanceof Error ? error.message : "Falha de conexão. Tente novamente.";
        setStatusResult({ leadId: id, message: `Não foi possível alterar a etapa de “${previous.nome}”. ${detail}`, failed: true });
      } finally { statusMutationRef.current = false; setPendingLeadId(null); }
    });
  }

  const tagSuggestions = useMemo(() => Array.from(new Set([...(stageLeads ?? []), ...leads].flatMap((lead) => lead.tags ?? []))).sort(), [stageLeads, leads]);

  function findLead(id: string): LeadListItem | null {
    return stageLeads?.find((lead) => lead.id === id)
      ?? leads.find((lead) => lead.id === id)
      ?? (selectedLead?.id === id ? selectedLead : null);
  }

  function patchEverywhere(id: string, patch: Partial<LeadListItem>) {
    const apply = (lead: LeadListItem) => lead.id === id ? patchLeadLocally(lead, patch) : lead;
    setLeads((current) => current.map(apply));
    setStageLeads((current) => current?.map(apply) ?? null);
    setSelectedLead((current) => current ? apply(current) : null);
  }

  // Edição inline (card e prévia): aplica na hora e desfaz só os campos
  // tocados se o servidor recusar. A RPC exige os três campos juntos.
  async function saveOperations(id: string, patch: LeadOperationsPatch): Promise<boolean> {
    const previous = findLead(id);
    if (!previous) return false;
    const next = { ...previous, ...patch };
    const rollback = Object.fromEntries(Object.keys(patch).map((key) => [key, previous[key as keyof LeadOperationsPatch]])) as LeadOperationsPatch;
    setError(null);
    patchEverywhere(id, patch);
    try {
      // Tags têm RPC própria; os demais campos vão juntos para update_lead_operations.
      const result = "tags" in patch
        ? await setLeadTags(id, next.tags ?? [])
        : await updateLeadOperations(id, {
          responsavelId: next.responsavel?.id,
          prioridade: next.prioridade,
          resumoStatus: next.resumo_status || "",
        });
      if (!result.ok) throw new Error(result.error || "Não foi possível salvar.");
      pushUndo(`edição de “${previous.nome}”`, () => { void saveOperations(id, rollback); });
      router.refresh();
      return true;
    } catch (failure) {
      patchEverywhere(id, rollback);
      setError(`Não foi possível salvar “${previous.nome}”. ${failure instanceof Error ? failure.message : "Falha de conexão."}`);
      return false;
    }
  }

  async function saveNextAction(id: string, iso: string | null): Promise<boolean> {
    const previous = findLead(id);
    if (!previous) return false;
    setError(null);
    patchEverywhere(id, { proxima_acao_em: iso });
    try {
      const result = await setLeadNextAction(id, iso ?? undefined);
      if (!result.ok) throw new Error(result.error || "Não foi possível salvar a próxima ação.");
      pushUndo(`lembrete de “${previous.nome}”`, () => { void saveNextAction(id, previous.proxima_acao_em); });
      router.refresh();
      return true;
    } catch (failure) {
      patchEverywhere(id, { proxima_acao_em: previous.proxima_acao_em });
      setError(failure instanceof Error ? failure.message : "Falha de conexão.");
      return false;
    }
  }

  // "Falei com o lead hoje": registra o contato (atualiza ultimo_contato_em) e
  // já deixa a próxima retomada marcada, numa única RPC.
  async function logContact(id: string, nextIso: string | null): Promise<boolean> {
    const previous = findLead(id);
    if (!previous) return false;
    setError(null);
    patchEverywhere(id, { ultimo_contato_em: new Date().toISOString(), proxima_acao_em: nextIso });
    try {
      const result = await registerLeadAttendance(id, { nota: "Contato registrado pelo CRM.", status: previous.status, proximaAcaoEm: nextIso ?? undefined });
      if (!result.ok) throw new Error(result.error || "Não foi possível registrar o contato.");
      router.refresh();
      return true;
    } catch (failure) {
      patchEverywhere(id, { ultimo_contato_em: previous.ultimo_contato_em, proxima_acao_em: previous.proxima_acao_em });
      setError(failure instanceof Error ? failure.message : "Falha de conexão.");
      return false;
    }
  }

  function submitManual(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setPendingLeadId("manual");
    startTransition(async () => {
      if (!confirmDuplicate) {
        const check = await findLeadDuplicates(manual.email, manual.telefone);
        if (!check.ok) {
          setError(check.error || "Não foi possível verificar duplicados.");
          setPendingLeadId(null);
          return;
        }
        if (check.duplicates?.length) {
          setDuplicates(check.duplicates);
          setConfirmDuplicate(true);
          setPendingLeadId(null);
          return;
        }
      }
      const result = await createManualLead({
        ...manual,
        proximaAcaoEm: localInputToIso(manual.proximaAcaoEm),
      });
      if (!result.ok) {
        setError(result.error || "Não foi possível criar o lead.");
        setPendingLeadId(null);
        return;
      }
      setManual(EMPTY_MANUAL);
      setDuplicates([]);
      setConfirmDuplicate(false);
      setManualOpen(false);
      router.push(`/admin/leads/${result.id}`);
      setPendingLeadId(null);
    });
  }

  const kpiData = kpis.status === "ok" ? kpis.data : null;
  const qualificationRate = kpiData?.eligible ? Math.round((kpiData.qualified / kpiData.eligible) * 100) : null;
  const activeFilterCount = ["q", "status", "canal", "segmento", "prioridade", "responsavel", "periodo", "vencida", "semResponsavel", "semAcao", "arquivados", "meus", "situacao", "captacao"]
    .filter((key) => Boolean(searchParams.get(key))).length;
  const selectedStatus = pendingFilterHref
    ? new URLSearchParams(pendingFilterHref.slice(1)).get("status")
    : searchParams.get("status");
  const localStageMode = stageLeads !== null && view === "inbox" &&
    [...searchParams.keys()].every((key) => key === "view" || key === "status" || key === "page" || key === "situacao");
  const localPage = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
  const stageMatches = localStageMode
    ? stageLeads.filter((lead) => searchParams.get("status") ? lead.status === searchParams.get("status") : searchParams.get("situacao") === "todos" || !isClosed(lead.status))
    : null;
  const visibleLeads = stageMatches?.slice((localPage - 1) * 25, localPage * 25) ?? leads;
  const visibleTotal = stageMatches?.length ?? total;
  const visiblePage = stageMatches ? localPage : page;
  const visiblePageCount = stageMatches ? Math.ceil(stageMatches.length / 25) : pageCount;
  const activeLead = selectedLead && (stageLeads?.find((lead) => lead.id === selectedLead.id)
    ?? leads.find((lead) => lead.id === selectedLead.id)
    ?? selectedLead);
  const activeStatusResult = statusResult?.leadId === activeLead?.id ? statusResult : null;

  function navigateStage(href: string) {
    setPendingFilterHref(href);
    if (localStageMode) window.history.pushState(null, "", href);
  }

  function applyFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget)) {
      if (typeof value === "string" && value.trim()) next.set(key, value);
    }
    const href = `?${next.toString()}`;
    if (filtersOpen) closeFilters();
    if (href === `?${currentQuery}`) return;
    setPendingFilterHref(href);
    router.push(href, { scroll: false });
  }

  function openLead(lead: LeadListItem, trigger: HTMLElement) {
    previewTriggerRef.current = trigger;
    setError(null);
    setSuccess(null);
    setSelectedLead(lead);
    if (lead.visualizado_em) return;
    const viewedAt = new Date().toISOString();
    setSelectedLead(patchLeadLocally(lead, { visualizado_em: viewedAt }));
    setLeads((current) => current.map((item) => item.id === lead.id ? patchLeadLocally(item, { visualizado_em: viewedAt }) : item));
    setStageLeads((current) => current?.map((item) => item.id === lead.id ? patchLeadLocally(item, { visualizado_em: viewedAt }) : item) ?? null);
    void markLeadViewed(lead.id).then((result) => {
      if (result.ok) return;
      setError("Não foi possível marcar este lead como visualizado.");
      setLeads((current) => current.map((item) => item.id === lead.id ? patchLeadLocally(item, { visualizado_em: lead.visualizado_em }) : item));
      setStageLeads((current) => current?.map((item) => item.id === lead.id ? patchLeadLocally(item, { visualizado_em: lead.visualizado_em }) : item) ?? null);
      setSelectedLead((current) => current?.id === lead.id ? patchLeadLocally(current, { visualizado_em: lead.visualizado_em }) : current);
    }).catch(() => setError("Não foi possível marcar este lead como visualizado."));
  }

  return (
    <div aria-busy={isPending} className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <p className="text-sm text-neutral-500">Priorize o próximo contato.</p>
        <button
          type="button"
          onClick={() => setManualOpen((value) => !value)}
          className="inline-flex min-h-11 items-center gap-2 rounded-md bg-neutral-900 px-4 text-sm font-medium text-white hover:bg-neutral-700"
        >
          <Plus className="h-4 w-4" /> Cadastrar lead
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 border-y border-neutral-300 py-3 text-sm sm:flex sm:flex-wrap sm:gap-x-6 sm:gap-y-2">
        <Metric label="Solicitações · 28d" value={kpiData?.received ?? "—"} />
        <Metric label="Novos" value={kpiData?.new ?? "—"} />
        <span className="hidden sm:contents"><Metric label="Qualificados" value={kpiData?.qualified ?? "—"} /><Metric label="Convertidos" value={kpiData?.converted ?? "—"} /></span>
        <Metric label="Qualificação · 28d" value={qualificationRate === null ? "—" : `${qualificationRate}%`} />
      </div>

      {kpis.status === "unavailable" && (
        <p role="alert" className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Indicadores indisponíveis. {kpis.reason} A lista de leads foi carregada separadamente.
        </p>
      )}

      <div className="flex flex-wrap gap-2" aria-label="Filas de atendimento"><StageChip href="?view=inbox" active={!activeFilterCount}>Em aberto</StageChip><StageChip href="?meus=1" active={searchParams.get("meus") === "1"}>Meus leads</StageChip><StageChip href="?vencida=1" active={searchParams.get("vencida") === "1"}>Vencidos</StageChip><StageChip href="?semResponsavel=1" active={searchParams.get("semResponsavel") === "1"}>Sem responsável</StageChip><StageChip href="?semAcao=1" active={searchParams.get("semAcao") === "1"}>Sem próxima ação</StageChip></div>
      <div className="flex items-center gap-1 border-b border-neutral-200" aria-label="Visualização dos leads">
        <ViewTab href={withView(searchParams, "inbox")} active={view === "inbox"}><LayoutList className="h-4 w-4" /> Inbox</ViewTab>
        <ViewTab href={withView(searchParams, "kanban")} active={view === "kanban"}><GripVertical className="h-4 w-4" /> Kanban</ViewTab>
        <button ref={filtersToggleRef} type="button" aria-expanded={filtersOpen} aria-controls="lead-filters" onClick={() => setFiltersOpen((value) => !value)} className={`ml-auto mb-1 inline-flex min-h-9 items-center gap-2 rounded-full px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-neutral-900 ${filtersOpen || activeFilterCount > 0 ? "bg-neutral-900 text-white hover:bg-neutral-700" : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"}`}>
          <SlidersHorizontal className="h-4 w-4" aria-hidden /> Filtros{activeFilterCount > 0 && <span className="rounded-full bg-white/20 px-1.5 text-xs tabular-nums">{activeFilterCount}</span>}
          <ChevronDown className={`hidden h-3.5 w-3.5 transition-transform md:block ${filtersOpen ? "rotate-180" : ""}`} aria-hidden />
        </button>
      </div>

      {view === "inbox" && <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:hidden" aria-label="Filtrar por etapa">
        <StageChip href={withStatus(searchParams, null)} active={!selectedStatus && searchParams.get("situacao") === "todos"} local={localStageMode} onNavigate={navigateStage}>Todos</StageChip>
        {STATUS.map((item) => <StageChip key={item.value} href={withStatus(searchParams, item.value)} active={selectedStatus === item.value} local={localStageMode} onNavigate={navigateStage}>{item.label}</StageChip>)}
      </div>}
      {pendingFilterHref && <p role="status" className="text-xs text-neutral-500">Atualizando lista de leads…</p>}

      {manualOpen && (
        <form onSubmit={submitManual} className="space-y-4 rounded-lg border border-neutral-200 bg-white p-5">
          <div>
            <h2 className="font-medium text-neutral-900">Cadastro manual</h2>
            <p className="text-xs text-neutral-500">Use somente para uma conversa recebida. Nenhum evento é enviado ao GA4.</p>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <Field label="Nome *"><input required value={manual.nome} onChange={(e) => setManual({ ...manual, nome: e.target.value })} className={INPUT_CLASS} /></Field>
            <Field label="Telefone"><input value={manual.telefone} onChange={(e) => { setManual({ ...manual, telefone: e.target.value }); setConfirmDuplicate(false); }} className={INPUT_CLASS} /></Field>
            <Field label="Email"><input type="email" value={manual.email} onChange={(e) => { setManual({ ...manual, email: e.target.value }); setConfirmDuplicate(false); }} className={INPUT_CLASS} /></Field>
            <Field label="Canal">
              <select value={manual.canal} onChange={(e) => setManual({ ...manual, canal: e.target.value as ManualLeadInput["canal"] })} className={INPUT_CLASS}>
                <option value="whatsapp">WhatsApp</option><option value="telefone">Telefone</option><option value="email">Email</option><option value="indicacao">Indicação</option><option value="manual">Outro</option>
              </select>
            </Field>
            <Field label="Segmento">
              <select value={manual.segmento} onChange={(e) => setManual({ ...manual, segmento: e.target.value as ManualLeadInput["segmento"] })} className={INPUT_CLASS}>
                <option value="nao_definido">Não definido</option><option value="residencial">Residencial</option><option value="comercial">Comercial</option>
              </select>
            </Field>
            <Field label="Próxima ação"><input type="datetime-local" value={manual.proximaAcaoEm || ""} onChange={(e) => setManual({ ...manual, proximaAcaoEm: e.target.value })} className={INPUT_CLASS} /></Field>
          </div>
          <Field label="Nota inicial"><textarea value={manual.mensagem} onChange={(e) => setManual({ ...manual, mensagem: e.target.value })} className={`${INPUT_CLASS} min-h-20 py-2`} /></Field>
          {manual.canal === "whatsapp" && (
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Página de origem (se informada na mensagem)"><input placeholder="/contato" pattern="/[a-zA-Z0-9/_-]*" value={manual.paginaOrigem || ""} onChange={(e) => setManual({ ...manual, paginaOrigem: e.target.value })} className={INPUT_CLASS} /></Field>
              <Field label="Botão de origem (se informado)"><input placeholder="whatsapp_flutuante" value={manual.ctaLocation || ""} onChange={(e) => setManual({ ...manual, ctaLocation: e.target.value })} className={INPUT_CLASS} /></Field>
            </div>
          )}
          {duplicates.length > 0 && (
            <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
              <p className="font-medium">Possível duplicidade encontrada:</p>
              {duplicates.map((lead) => <Link key={lead.id} href={`/admin/leads/${lead.id}`} className="mt-1 block underline">{lead.nome} · {lead.email || lead.telefone}</Link>)}
              <p className="mt-2 text-xs">Revise os registros. Clique novamente em “Salvar mesmo assim” para preservar este contato separado.</p>
            </div>
          )}
          <button disabled={pendingLeadId === "manual"} className="min-h-11 rounded-md bg-neutral-900 px-4 py-2 text-sm text-white disabled:opacity-50">
            {pendingLeadId === "manual" ? "Salvando…" : confirmDuplicate ? "Salvar mesmo assim" : "Verificar e salvar"}
          </button>
        </form>
      )}

      {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {success && <p role="status" className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{success}</p>}
      {statusResult && <p role={statusResult.failed ? "alert" : "status"} className={`rounded-md border px-3 py-2 text-sm ${statusResult.failed ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>{statusResult.message}</p>}

      {filtersOpen && <div aria-hidden="true" onClick={closeFilters} className="fixed inset-0 z-40 bg-neutral-950/30 md:hidden" />}
      <form key={currentQuery} ref={filterPanelRef} onSubmit={applyFilters} id="lead-filters" role={filtersOpen ? "dialog" : undefined} aria-modal={filtersOpen ? true : undefined} aria-label={filtersOpen ? "Filtrar leads" : undefined} className={`${filtersOpen ? "grid" : "hidden"} fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 max-h-[70vh] gap-3 overflow-y-auto rounded-lg border border-neutral-200 bg-white p-4 shadow-2xl md:static md:max-h-none md:grid-cols-2 md:bg-neutral-50/60 md:shadow-none lg:grid-cols-4 xl:grid-cols-5`}>
        <div className="flex items-center justify-between md:hidden"><p className="text-sm font-semibold text-neutral-900">Filtros</p><button type="button" onClick={closeFilters} aria-label="Fechar filtros" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-neutral-500 hover:text-neutral-900"><X className="h-5 w-5" /></button></div>
        <input type="hidden" name="view" value={view} />
        {searchParams.get("meus") === "1" && <input type="hidden" name="meus" value="1" />}
        <FilterSelect name="situacao" label="Em aberto" options={[{value:"todos",label:"Todos, inclusive encerrados"}]} current={searchParams.get("situacao")} />
        <input name="q" defaultValue={searchParams.get("q") || ""} aria-label="Buscar por nome, telefone ou email" placeholder="Nome, telefone ou email" className={`${INPUT_CLASS} md:col-span-2`} />
        <FilterSelect name="status" label="Todas as etapas da fila" options={STATUS} current={searchParams.get("status")} />
        <FilterSelect name="canal" label="Todos os canais" options={[{value:"form",label:"Formulário"},{value:"whatsapp",label:"WhatsApp"},{value:"telefone",label:"Telefone"},{value:"email",label:"Email"},{value:"indicacao",label:"Indicação"},{value:"manual",label:"Manual"}]} current={searchParams.get("canal")} />
        <FilterSelect name="captacao" label="Todas as solicitações" options={[{value:"contato",label:"Contato comercial"},{value:"material",label:"Download de material"}]} current={searchParams.get("captacao")} />
        <FilterSelect name="segmento" label="Todos os segmentos" options={[{value:"residencial",label:"Residencial"},{value:"comercial",label:"Comercial"},{value:"nao_definido",label:"Não definido"}]} current={searchParams.get("segmento")} />
        <FilterSelect name="prioridade" label="Toda prioridade" options={[{value:"urgente",label:"Urgente"},{value:"alta",label:"Alta"},{value:"normal",label:"Normal"}]} current={searchParams.get("prioridade")} />
        <FilterSelect name="responsavel" label="Toda a equipe" options={responsibles.map((item) => ({ value: item.id, label: item.nome }))} current={searchParams.get("responsavel")} />
        <FilterSelect name="periodo" label="Todo período" options={[{value:"7",label:"7 dias"},{value:"28",label:"28 dias"},{value:"90",label:"90 dias"}]} current={searchParams.get("periodo")} />
        <label className="flex items-center gap-2 text-xs text-neutral-600"><input type="checkbox" name="vencida" value="1" defaultChecked={searchParams.get("vencida") === "1"} /> Ação vencida</label>
        <label className="flex items-center gap-2 text-xs text-neutral-600"><input type="checkbox" name="semResponsavel" value="1" defaultChecked={searchParams.get("semResponsavel") === "1"} /> Sem responsável</label>
        <label className="flex items-center gap-2 text-xs text-neutral-600"><input type="checkbox" name="semAcao" value="1" defaultChecked={searchParams.get("semAcao") === "1"} /> Sem próxima ação</label>
        <label className="flex items-center gap-2 text-xs text-neutral-600"><input type="checkbox" name="arquivados" value="1" defaultChecked={searchParams.get("arquivados") === "1"} /> Arquivados</label>
        <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-neutral-900 text-sm font-medium text-white hover:bg-neutral-700"><RefreshCw className="h-4 w-4" /> Aplicar</button>
        <Link href={`?view=${view}`} onClick={() => setFiltersOpen(false)} className="inline-flex min-h-11 items-center justify-center text-sm text-neutral-600 underline-offset-4 hover:underline">Limpar filtros</Link>
      </form>

      <datalist id={TAG_SUGGESTIONS_ID}>{tagSuggestions.map((tag) => <option key={tag} value={tag} />)}</datalist>
      {view === "kanban" ? (
        <>
          {total > leads.length && <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">Esta página do Kanban mostra {leads.length} de {total} leads, por próxima ação e prioridade. Use a paginação para ver os demais.</p>}
          <p className="text-xs text-neutral-500 md:hidden">Deslize para ver as etapas. Toque no card para abrir a prévia.</p>
          <LeadKanban leads={leads} pendingLeadId={pendingLeadId} onStatusChange={changeStatus} onSaveOperations={saveOperations} onSaveNextAction={saveNextAction} onLogContact={logContact} onOpen={openLead} />
        </>
      ) : (
        <LeadInbox leads={visibleLeads} pendingLeadId={pendingLeadId} onStatusChange={changeStatus} onOpen={openLead} />
      )}

      <LeadQuickView
        lead={activeLead}
        preview={preview?.id === activeLead?.id ? preview : null}
        onClose={() => setSelectedLead(null)}
        onRestoreFocus={() => { if (previewTriggerRef.current?.isConnected) previewTriggerRef.current.focus(); }}
        onStatusChange={(id, status) => {
          if (status === "desqualificado") setSelectedLead(null);
          changeStatus(id, status);
        }}
        responsibles={responsibles}
        onSaveOperations={saveOperations}
        onSaveNextAction={saveNextAction}
        onLogContact={logContact}
        onContactSaved={(id, patch) => { patchEverywhere(id, patch); router.refresh(); }}
        pending={pendingLeadId !== null}
        savingStatus={pendingLeadId === activeLead?.id}
        error={activeStatusResult?.failed ? activeStatusResult.message : error}
        success={activeStatusResult && !activeStatusResult.failed ? activeStatusResult.message : success}
      />

      {<div className="flex flex-wrap items-center justify-between gap-2 text-sm text-neutral-600">
        <span>{visibleTotal} registro{visibleTotal === 1 ? "" : "s"}</span>
        <div className="flex items-center gap-3"><PageLink page={visiblePage - 1} disabled={visiblePage <= 1}><ChevronLeft className="h-4 w-4" /> Anterior</PageLink><span>{visiblePage} / {Math.max(visiblePageCount, 1)}</span><PageLink page={visiblePage + 1} disabled={visiblePage >= visiblePageCount}>Próxima <ChevronRight className="h-4 w-4" /></PageLink></div>
      </div>}

      {disqualifying && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-black/50 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDisqualifying(null); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="disqualify-title" className="w-full max-w-md rounded-lg bg-white p-5 shadow-xl">
            <h2 id="disqualify-title" className="font-semibold text-neutral-900">Desqualificar lead</h2>
            <p className="mt-1 text-sm text-neutral-500">Registre o motivo para manter o histórico comercial útil.</p>
            <textarea autoFocus value={disqualifying.reason} onChange={(event) => setDisqualifying({ ...disqualifying, reason: event.target.value })} className={`${INPUT_CLASS} mt-4 min-h-24 py-2`} placeholder="Ex.: região não atendida ou prazo incompatível" />
            <div className="mt-4 flex justify-end gap-2"><button type="button" onClick={() => setDisqualifying(null)} className="min-h-11 rounded-md border border-neutral-300 px-3 py-2 text-sm">Cancelar</button><button type="button" disabled={!disqualifying.reason.trim()} onClick={() => { commitStatus(disqualifying.id, "desqualificado", disqualifying.reason.trim()); setDisqualifying(null); }} className="min-h-11 rounded-md bg-neutral-900 px-3 py-2 text-sm text-white disabled:opacity-40">Confirmar</button></div>
          </div>
        </div>
      )}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return <div className="flex min-w-0 flex-col sm:flex-row sm:items-baseline sm:gap-2"><span className="truncate text-[11px] text-neutral-500 sm:text-xs">{label}</span><strong className="font-semibold tabular-nums text-neutral-900">{value}</strong></div>;
}

function ViewTab({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return <Link href={href} aria-current={active ? "page" : undefined} className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium ${active ? "border-neutral-900 text-neutral-900" : "border-transparent text-neutral-500 hover:text-neutral-900"}`}>{children}</Link>;
}

function withView(params: URLSearchParams, view: "inbox" | "kanban"): string {
  const next = new URLSearchParams(params.toString());
  next.set("view", view);
  next.delete("page");
  return `?${next.toString()}`;
}

function withStatus(params: URLSearchParams, status: LeadStatus | null): string {
  const next = new URLSearchParams(params.toString());
  next.set("view", "inbox");
  next.delete("page");
  if (status) next.set("status", status); else { next.delete("status"); next.set("situacao", "todos"); }
  return `?${next.toString()}`;
}

function StageChip({ href, active, local, onNavigate, children }: { href: string; active: boolean; local?: boolean; onNavigate?: (href: string) => void; children: React.ReactNode }) {
  return <Link href={href} onClick={(event) => {
    if (!active && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      if (local) event.preventDefault();
      onNavigate?.(href);
    }
  }} aria-current={active ? "page" : undefined} className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-3 text-xs font-medium ${active ? "border-neutral-950 bg-neutral-950 text-white" : "border-neutral-200 bg-white text-neutral-600"}`}>{children}</Link>;
}

function priorityMeta(priority: LeadPriority) {
  if (priority === "urgente") return { label: "Urgente", className: "border-red-300 bg-red-50 text-red-800" };
  if (priority === "alta") return { label: "Alta", className: "border-amber-300 bg-amber-50 text-amber-800" };
  return { label: "Normal", className: "border-neutral-200 bg-neutral-50 text-neutral-600" };
}

function LeadQuickView({ lead, preview, onClose, onRestoreFocus, onStatusChange, responsibles, onSaveOperations, onSaveNextAction, onLogContact, onContactSaved, pending, savingStatus, error, success }: {
  lead: LeadListItem | null;
  preview: { id: string; status: "loading" } |
    { id: string; status: "ok"; data: LeadPreviewDetails } |
    { id: string; status: "unavailable"; reason: string } | null;
  onClose: () => void;
  onRestoreFocus: () => void;
  onStatusChange: (id: string, status: LeadStatus) => void;
  responsibles: LeadResponsible[];
  onSaveOperations: SaveOperations;
  onSaveNextAction: (id: string, iso: string | null) => Promise<boolean>;
  onLogContact: (id: string, nextIso: string | null) => Promise<boolean>;
  onContactSaved: (id: string, patch: { nome: string; email: string | null; telefone: string | null }) => void;
  pending: boolean;
  savingStatus: boolean;
  error: string | null;
  success: string | null;
}) {
  const params = useSearchParams();
  const [dragY, setDragY] = useState(0);
  const dragStart = useRef<{ y: number; at: number } | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current); }, []);
  useEffect(() => { setDragY(0); }, [lead?.id]);

  function startDismissGesture(event: React.PointerEvent<HTMLElement>) {
    if (window.innerWidth >= 768 || event.pointerType === "mouse" || (event.target as HTMLElement).closest("button, a, input, select, textarea")) return;
    dragStart.current = { y: event.clientY, at: performance.now() };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDismissGesture(event: React.PointerEvent<HTMLElement>) {
    if (!dragStart.current) return;
    setDragY(Math.max(0, Math.min(420, event.clientY - dragStart.current.y)));
  }

  function endDismissGesture(event: React.PointerEvent<HTMLElement>) {
    const start = dragStart.current;
    if (!start) return;
    dragStart.current = null;
    const distance = Math.max(0, event.clientY - start.y);
    const velocity = distance / Math.max(1, performance.now() - start.at);
    if (distance > 110 || (distance > 45 && velocity > 0.6)) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        onClose();
        return;
      }
      setDragY(window.innerHeight);
      closeTimer.current = setTimeout(onClose, 180);
    } else {
      setDragY(0);
    }
  }

  const phoneDigits = normalizeLeadPhone(lead?.telefone);
  const details = preview?.status === "ok" ? preview.data : null;
  return <DialogPrimitive.Root open={Boolean(lead)} onOpenChange={(open) => { if (!open) onClose(); }}>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-[150] bg-black/45" />
      {lead && <DialogPrimitive.Content onCloseAutoFocus={(event) => { event.preventDefault(); onRestoreFocus(); }} style={{ transform: `translateY(${dragY}px)`, transitionDuration: dragStart.current ? "0ms" : undefined }} className="fixed inset-x-0 bottom-0 z-[151] flex h-[min(42rem,calc(100dvh-env(safe-area-inset-top)-0.5rem))] flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl outline-none transition-transform duration-200 ease-out motion-reduce:transition-none md:inset-y-0 md:left-auto md:right-0 md:h-auto md:w-[min(32rem,100vw)] md:rounded-none">
        <header onPointerDown={startDismissGesture} onPointerMove={moveDismissGesture} onPointerUp={endDismissGesture} onPointerCancel={() => { dragStart.current = null; setDragY(0); }} className="border-b border-neutral-200 px-5 pb-4 pt-2 touch-none md:pt-5 md:touch-auto">
          <div aria-hidden className="mx-auto mb-3 h-1 w-10 rounded-full bg-neutral-300 md:hidden" />
          <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <DialogPrimitive.Title className="truncate text-xl font-semibold text-neutral-950">{lead.nome}</DialogPrimitive.Title>
            <DialogPrimitive.Description className="mt-1 truncate text-sm text-neutral-500">{lead.email || lead.telefone || "Sem contato cadastrado"}</DialogPrimitive.Description>
          </div>
          <DialogPrimitive.Close aria-label="Fechar prévia do lead" className="-mr-2 -mt-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"><X className="h-5 w-5" /></DialogPrimitive.Close>
          </div>
        </header>
        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {lead.mensagem && <blockquote className="rounded-lg bg-neutral-50 px-4 py-3 text-sm leading-relaxed text-neutral-800"><p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">Mensagem do lead</p><p className="whitespace-pre-wrap break-words">{lead.mensagem}</p></blockquote>}
          {!isClosed(lead.status) && <section className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-neutral-200 px-3 py-2.5" aria-label="Contato e retomada">
            <div className="min-w-0"><p className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">Último contato</p><LastContactChip size="md" value={lead.ultimo_contato_em} label={`Último contato com ${lead.nome}`} onLogContact={(iso) => void onLogContact(lead.id, iso)} /></div>
            <div className="text-right"><p className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">Retomar</p><FollowUpPicker size="md" value={lead.proxima_acao_em} label={`Retomar contato com ${lead.nome}`} onChange={(iso) => void onSaveNextAction(lead.id, iso)} /></div>
          </section>}
          <section className="space-y-3 border-b border-neutral-200 pb-5" aria-label="Edição rápida">
            <div className="grid grid-cols-2 gap-3">
              <label className="col-span-2 space-y-1 text-xs font-medium text-neutral-600"><span>Etapa</span><select value={lead.status} onChange={(event) => onStatusChange(lead.id, event.target.value as LeadStatus)} disabled={pending} className={INPUT_CLASS}>{STATUS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
              <label className="space-y-1 text-xs font-medium text-neutral-600"><span>Urgência</span><span className="block"><PrioritySelect size="md" value={lead.prioridade} label={`Urgência de ${lead.nome}`} onChange={(prioridade) => void onSaveOperations(lead.id, { prioridade })} /></span></label>
              <label className="space-y-1 text-xs font-medium text-neutral-600"><span>Responsável</span><ResponsibleSelect size="md" value={lead.responsavel?.id ?? null} responsibles={responsibles} label={`Responsável por ${lead.nome}`} onChange={(responsavel) => void onSaveOperations(lead.id, { responsavel })} /></label>
            </div>
            <div className="space-y-1"><p className="text-xs font-medium text-neutral-600">Descrição</p><InlineSummary value={lead.resumo_status} label={`Descrição de ${lead.nome}`} rows={4} onSave={(resumo_status) => onSaveOperations(lead.id, { resumo_status })} className="border-neutral-300 bg-white text-sm" /></div>
            <div className="space-y-1"><p className="text-xs font-medium text-neutral-600">Tags</p><TagEditor tags={lead.tags ?? []} label={`Tags de ${lead.nome}`} onChange={(tags) => void onSaveOperations(lead.id, { tags })} /></div>
            {savingStatus && <p role="status" className="text-xs text-neutral-500">Salvando etapa…</p>}
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            {success && !pending && <p role="status" className="text-xs text-emerald-700">{success}</p>}
          </section>
          <section className="space-y-3 border-b border-neutral-200 pb-5">
            <h2 className="text-sm font-semibold text-neutral-900">Contato</h2>
            <LeadContactEditor key={lead.id} lead={lead} details={details} onSaved={(patch) => onContactSaved(lead.id, patch)} />
          </section>
          <div className="grid grid-cols-3 gap-2 max-[360px]:grid-cols-2">
            {phoneDigits && <a href={`tel:+${phoneDigits}`} className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-neutral-300 text-sm font-medium focus-visible:outline-2 focus-visible:outline-neutral-900"><Phone className="h-4 w-4" /> Ligar</a>}
            {phoneDigits && <a href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md bg-neutral-950 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 max-[360px]:order-first max-[360px]:col-span-2"><MessageCircle className="h-4 w-4" /> WhatsApp</a>}
            {lead.email && <a href={`mailto:${lead.email}`} className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-neutral-300 text-sm font-medium focus-visible:outline-2 focus-visible:outline-neutral-900"><Mail className="h-4 w-4" /> Email</a>}
          </div>
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-neutral-900">Origem da solicitação</h2>
            {preview?.status === "loading" && <div role="status" aria-label="Carregando contexto do lead" className="grid grid-cols-2 gap-3 animate-pulse motion-reduce:animate-none"><span className="h-10 rounded bg-neutral-100" /><span className="h-10 rounded bg-neutral-100" /><span className="h-10 rounded bg-neutral-100" /><span className="h-10 rounded bg-neutral-100" /></div>}
            {preview?.status === "unavailable" && <p role="alert" className="text-sm text-amber-800">{preview.reason}</p>}
            {details && <>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <div><dt className="text-neutral-500">Recebido</dt><dd className="mt-0.5 text-neutral-900">{LEAD_DATE_SHORT.format(new Date(details.criado_em))}</dd></div>
                <div><dt className="text-neutral-500">Canal</dt><dd className="mt-0.5 text-neutral-900">{details.canal}</dd></div>
              </dl>
              {details.mensagem && !lead.mensagem && <div><p className="text-xs text-neutral-500">Mensagem</p><p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-neutral-800">{details.mensagem}</p></div>}
              {details.pagina_origem && <p className="break-all text-xs text-neutral-500">Origem: {details.pagina_origem}</p>}
            </>}
          </section>
        </div>
        <footer className="border-t border-neutral-200 bg-white px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-4 md:pb-5">
          <Link href={leadHref(lead.id, `/admin/leads?${params.toString()}`)} onClick={onClose} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-neutral-300 text-sm font-medium text-neutral-900 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900">Histórico, arquivos e orçamentos <ChevronRight className="h-4 w-4" /></Link>
        </footer>
      </DialogPrimitive.Content>}
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>;
}

function LeadInbox({ leads, pendingLeadId, onStatusChange, onOpen }: { leads: LeadListItem[]; pendingLeadId: string | null; onStatusChange: (id: string, status: LeadStatus) => void; onOpen: (lead: LeadListItem, trigger: HTMLElement) => void }) {
  const params = useSearchParams();
  return <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
    <div className="hidden grid-cols-[1fr_1.4fr_.75fr_.85fr_.8fr_.25fr] gap-4 border-b bg-neutral-50 px-4 py-2 text-[11px] font-medium uppercase tracking-wider text-neutral-500 lg:grid">
      <span>Contato</span><span>Resumo</span><span>Responsável</span><span>Próxima ação</span><span>Etapa</span><span />
    </div>
    {leads.length === 0 ? <p className="px-4 py-10 text-center text-sm text-neutral-500">Nenhum lead corresponde aos filtros.</p> : leads.map((lead) => {
      const priority = priorityMeta(lead.prioridade);
      // Mesma regra do filtro e do push (028): lead encerrado não tem ação vencida.
      const overdue = Boolean(lead.proxima_acao_em && new Date(lead.proxima_acao_em) < new Date() && !isClosed(lead.status));
      return <article key={lead.id} className="relative grid gap-3 border-b py-4 pl-4 pr-10 text-sm transition-colors last:border-0 hover:bg-neutral-50 focus-within:bg-neutral-50 lg:grid-cols-[1fr_1.4fr_.75fr_.85fr_.8fr_.25fr] lg:items-center lg:pr-4">
        <Link href={leadHref(lead.id, `/admin/leads?${params.toString()}`)} prefetch={false} onClick={(event) => {
          if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
            event.preventDefault();
            onOpen(lead, event.currentTarget);
          }
        }} aria-label={`Pré-visualizar ${lead.nome}`} className="absolute inset-0 z-10 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-neutral-900" />
        <div className="min-w-0">
          <div className="flex items-center gap-2"><p className="truncate font-semibold text-neutral-900">{lead.nome}</p>{!lead.visualizado_em && <span className="h-2 w-2 shrink-0 rounded-full bg-blue-600" title="Não visualizado" />}</div>
          <p className="truncate text-xs text-neutral-500">{lead.email || lead.telefone || "Sem contato"}</p>{lead.tipo_captacao === "material" && <p className="mt-1 text-xs text-neutral-500">Download de material</p>}
          {lead.resumo_status && <p className="mt-1 line-clamp-1 text-xs text-neutral-600 lg:hidden">{lead.resumo_status}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-2 lg:hidden"><span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${priority.className}`}>{priority.label}</span><select value={lead.status} onChange={(event) => onStatusChange(lead.id, event.target.value as LeadStatus)} disabled={pendingLeadId !== null} aria-label={`Etapa de ${lead.nome}`} className="relative z-20 min-h-7 rounded-full border border-neutral-200 bg-white px-2 py-0.5 text-[10px] font-medium text-neutral-600 focus-visible:outline-2 focus-visible:outline-neutral-900">{STATUS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select>{lead.artifact_count > 0 && <span className="inline-flex items-center gap-1 text-[10px] text-neutral-500"><FileText className="h-3 w-3" />{lead.artifact_count}</span>}</div>
        </div>
        <div className="hidden min-w-0 lg:block">
          <p className="line-clamp-2 text-sm text-neutral-800">{lead.resumo_status || "Sem atualização operacional"}</p>
          <div className="mt-1 hidden items-center gap-2 lg:flex"><span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${priority.className}`}>{priority.label}</span>{lead.artifact_count > 0 && <span className="inline-flex items-center gap-1 text-[10px] text-neutral-500"><FileText className="h-3 w-3" />{lead.artifact_count}</span>}</div>
        </div>
        <p className="inline-flex items-center gap-1.5 text-xs text-neutral-600"><UserRound className="h-3.5 w-3.5" />{lead.responsavel?.nome || "Sem responsável"}</p>
        <p className={`inline-flex items-center gap-1.5 text-xs ${overdue ? "font-semibold text-red-700" : "text-neutral-600"}`}><Clock3 className="h-3.5 w-3.5" />{lead.proxima_acao_em ? LEAD_DATE_SHORT.format(new Date(lead.proxima_acao_em)) : "Não agendada"}</p>
        <select value={lead.status} onChange={(event) => onStatusChange(lead.id, event.target.value as LeadStatus)} disabled={pendingLeadId !== null} className={`${INPUT_CLASS} relative z-20 hidden h-9 text-xs lg:block`} aria-label={`Status de ${lead.nome}`}>{STATUS.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}</select>
        <ChevronRight className="absolute right-4 top-5 h-4 w-4 text-neutral-400 lg:static lg:justify-self-end" aria-hidden />
      </article>;
    })}
  </div>;
}

type KanbanProps = {
  pendingLeadId: string | null;
  onStatusChange: (id: string, status: LeadStatus) => void;
  onSaveOperations: SaveOperations;
  onSaveNextAction: (id: string, iso: string | null) => Promise<boolean>;
  onLogContact: (id: string, nextIso: string | null) => Promise<boolean>;
  onOpen: (lead: LeadListItem, trigger: HTMLElement) => void;
};

function LeadKanban({ leads, ...rest }: KanbanProps & { leads: LeadListItem[] }) {
  const { onStatusChange } = rest;
  const sensors = useSensors(useSensor(CardPointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor));
  const leadById = useMemo(() => new Map(leads.map((lead) => [lead.id, lead])), [leads]);
  function handleDragEnd(event: DragEndEvent) {
    const lead = leadById.get(String(event.active.id));
    const target = event.over?.id as LeadStatus | undefined;
    if (lead && target && STATUS.some((status) => status.value === target) && lead.status !== target) onStatusChange(lead.id, target);
  }
  // Arrastar o fundo do quadro com o mouse rola as raias para o lado.
  const panRef = useRef<{ x: number; left: number; id: number } | null>(null);
  function startPan(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    // Menus em portal (retomada, último contato) propagam eventos pela árvore React.
    if (!event.currentTarget.contains(event.target as Node)) return;
    if ((event.target as Element).closest(PAN_IGNORE_SELECTOR)) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    panRef.current = { x: event.clientX, left: event.currentTarget.scrollLeft, id: event.pointerId };
  }
  function movePan(event: React.PointerEvent<HTMLDivElement>) {
    const pan = panRef.current;
    if (pan && pan.id === event.pointerId) event.currentTarget.scrollLeft = pan.left - (event.clientX - pan.x);
  }
  function endPan(event: React.PointerEvent<HTMLDivElement>) {
    if (panRef.current?.id !== event.pointerId) return;
    panRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }
  // O quadro tem rolagem própria nos dois eixos: assim o cabeçalho de cada raia
  // fica preso no topo enquanto se desce pelos cards (sticky precisa do mesmo
  // contêiner de rolagem; com overflow-x só no quadro, ele não grudaria na página).
  return <div onPointerDown={startPan} onPointerMove={movePan} onPointerUp={endPan} onPointerCancel={endPan} className="-mx-4 max-h-[calc(100dvh-9rem)] overflow-auto overscroll-contain px-4 pb-2 snap-x snap-mandatory md:mx-0 md:cursor-grab md:px-0 md:snap-none md:active:cursor-grabbing" aria-label="Kanban de leads">
    <DndContext id="leads-kanban" sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <div className="flex items-start gap-3">
        {STATUS.map((status) => <KanbanColumn key={status.value} status={status} leads={leads.filter((lead) => lead.status === status.value)} {...rest} />)}
      </div>
    </DndContext>
  </div>;
}

const COLUMN_ACCENT: Partial<Record<LeadStatus, string>> = {
  novo: "bg-blue-500",
  convertido: "bg-emerald-500",
  berkahn_obra: "bg-emerald-700",
  desqualificado: "bg-neutral-400",
};

function KanbanColumn({ status, leads, pendingLeadId, ...rest }: KanbanProps & { status: { value: LeadStatus; label: string }; leads: LeadListItem[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: status.value });
  const due = leads.filter((lead) => !isClosed(lead.status) && followUpDue(lead.proxima_acao_em)).length;
  return <section ref={setNodeRef} aria-label={status.label} className={`w-[min(80vw,17.5rem)] shrink-0 snap-start min-h-[360px] rounded-xl border transition-colors ${isOver ? "border-neutral-900 bg-neutral-100" : "border-neutral-200 bg-neutral-50"}`}>
    <header className={`sticky top-0 z-30 flex items-center justify-between gap-2 rounded-t-xl border-b px-3 py-2.5 backdrop-blur ${isOver ? "border-neutral-300 bg-neutral-100/95" : "border-neutral-200/70 bg-neutral-50/95"}`}>
      <h2 className="flex min-w-0 items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-700"><span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${COLUMN_ACCENT[status.value] ?? "bg-neutral-300"}`} /><span className="truncate">{status.label}</span></h2>
      <span className="flex shrink-0 items-center gap-1.5">
        {due > 0 && <span title={`${due} para retomar hoje ou atrasado${due === 1 ? "" : "s"}`} className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800"><Clock3 className="h-3 w-3" aria-hidden />{due}</span>}
        <span className="rounded-full bg-white px-2 py-0.5 text-xs tabular-nums text-neutral-500">{leads.length}</span>
      </span>
    </header>
    <div className="space-y-2 p-2.5">{leads.length === 0 ? <p className="py-8 text-center text-xs text-neutral-400">Arraste um card para cá</p> : leads.map((lead) => <KanbanCard key={lead.id} lead={lead} disabled={pendingLeadId !== null} {...rest} />)}</div>
  </section>;
}

function followUpDue(iso: string | null): boolean {
  if (!iso) return false;
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return Date.parse(iso) <= end.getTime();
}

const PRIORITY_DOT: Partial<Record<LeadPriority, { className: string; label: string }>> = {
  urgente: { className: "bg-red-500", label: "Urgente" },
  alta: { className: "bg-amber-500", label: "Prioridade alta" },
};

function KanbanCard({ lead, disabled, onSaveOperations, onSaveNextAction, onLogContact, onOpen }: Omit<KanbanProps, "pendingLeadId" | "onStatusChange"> & { lead: LeadListItem; disabled: boolean }) {
  const params = useSearchParams();
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, isDragging } = useDraggable({ id: lead.id, data: { status: lead.status }, disabled });
  // Soltar o card dispara um click no link de prévia; ignora esse click.
  const droppedAtRef = useRef(0);
  useDndMonitor({
    onDragEnd: (event) => { if (event.active.id === lead.id) droppedAtRef.current = Date.now(); },
    onDragCancel: (event) => { if (event.active.id === lead.id) droppedAtRef.current = Date.now(); },
  });
  const priority = PRIORITY_DOT[lead.prioridade];
  const closed = isClosed(lead.status);
  return <article ref={setNodeRef} onPointerDown={listeners?.onPointerDown as React.PointerEventHandler | undefined} style={{ transform: CSS.Translate.toString(transform) }} className={`group relative md:cursor-grab ${isDragging ? "md:cursor-grabbing" : ""} rounded-lg border border-neutral-200 bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-[border-color,box-shadow] hover:border-neutral-300 hover:shadow-md focus-within:border-neutral-900 ${isDragging ? "z-40 opacity-80 shadow-xl" : ""}`}>
    <Link href={leadHref(lead.id, `/admin/leads?${params.toString()}`)} prefetch={false} draggable={false} onClick={(event) => {
      if (Date.now() - droppedAtRef.current < 400) { event.preventDefault(); return; }
      if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
        event.preventDefault();
        onOpen(lead, event.currentTarget);
      }
    }} aria-label={`Pré-visualizar ${lead.nome}`} className="absolute inset-0 z-10 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900" />
    <div className="flex items-start justify-between gap-2">
      <span className="flex min-w-0 items-center gap-1.5 pt-0.5">
        {!lead.visualizado_em && <span className="h-2 w-2 shrink-0 rounded-full bg-blue-600" title="Não visualizado" />}
        {priority && <span className={`h-2 w-2 shrink-0 rounded-full ${priority.className}`} title={priority.label} aria-label={priority.label} />}
        <span className="truncate text-sm font-semibold text-neutral-900" title={lead.nome}>{lead.nome}</span>
      </span>
      <button type="button" aria-label={`Mover ${lead.nome}`} ref={setActivatorNodeRef} data-drag-handle onKeyDown={listeners?.onKeyDown as React.KeyboardEventHandler | undefined} className="relative z-20 -mr-2 -mt-1.5 hidden min-h-8 min-w-8 shrink-0 cursor-grab touch-none items-center justify-center rounded text-neutral-300 opacity-0 transition-opacity hover:bg-neutral-100 hover:text-neutral-700 focus-visible:opacity-100 group-hover:opacity-100 md:inline-flex" {...attributes}><GripVertical className="h-4 w-4" /></button>
    </div>
    {lead.mensagem && <p className="mt-1.5 line-clamp-3 whitespace-pre-line text-[13px] leading-snug text-neutral-700" title={lead.mensagem}>{lead.mensagem}</p>}
    <div className={`-mx-2 ${lead.mensagem ? "mt-1" : "mt-0.5"} [&_button]:text-neutral-500`}><InlineSummary compact value={lead.resumo_status} label={`Descrição de ${lead.nome}`} onSave={(resumo_status) => onSaveOperations(lead.id, { resumo_status })} /></div>
    {!closed && <div className="mt-2 flex min-w-0 items-center justify-between gap-2 border-t border-neutral-100 pt-2">
      <LastContactChip value={lead.ultimo_contato_em} label={`Último contato com ${lead.nome}`} disabled={disabled} onLogContact={(iso) => void onLogContact(lead.id, iso)} />
      <FollowUpPicker value={lead.proxima_acao_em} label={`Retomar contato com ${lead.nome}`} disabled={disabled} onChange={(iso) => void onSaveNextAction(lead.id, iso)} />
    </div>}
  </article>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="space-y-1 text-xs font-medium text-neutral-700"><span>{label}</span>{children}</label>;
}

function FilterSelect({ name, label, options, current }: { name: string; label: string; options: Array<{value:string;label:string}>; current: string | null }) {
  return <select aria-label={label} name={name} defaultValue={current || ""} className={INPUT_CLASS}><option value="">{label}</option>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>;
}

function PageLink({ page, disabled, children }: { page: number; disabled: boolean; children: React.ReactNode }) {
  const params = useSearchParams();
  const next = new URLSearchParams(params.toString());
  next.set("page", String(page));
  if (disabled) return <span className="inline-flex items-center gap-1 opacity-40">{children}</span>;
  return <Link href={`?${next.toString()}`} className="inline-flex items-center gap-1 hover:text-neutral-900">{children}</Link>;
}

export interface LeadActivity {
  id: string;
  action: string;
  details: Record<string, unknown> | null;
  created_at: string;
  user_name: string | null;
}

export interface LinkedCommercialRecord {
  id: string;
  label: string;
  status: string;
  href: string | null;
}

export interface LeadContextLinks {
  post: { label: string; href: string } | null;
  pauta: { label: string; href: string } | null;
}

export function LeadDetail({
  lead,
  activities,
  budgets,
  proposals,
  artifacts,
  responsibles,
  contextLinks,
  privacyPanel,
  hasMoreActivities = false, sectionErrors = [],
}: {
  lead: AnalyticsLead & { tipo_captacao?: "contato" | "material" };
  activities: LeadActivity[];
  budgets: LinkedCommercialRecord[];
  proposals: LinkedCommercialRecord[];
  artifacts: LeadArtifact[];
  responsibles: LeadResponsible[];
  contextLinks: LeadContextLinks;
  /** Painel LGPD; a página só passa para owner. */
  privacyPanel?: React.ReactNode;
  hasMoreActivities?: boolean;
  sectionErrors?: string[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const sendingBudget = params.get("atendimento") === "envio";
  const [status, setStatus] = useState<LeadStatus>(sendingBudget ? "proposta_enviada" : lead.status);
  const [reason, setReason] = useState(lead.motivo_desqualificacao || "");
  const [note, setNote] = useState(sendingBudget ? `Orçamento ${params.get("orcamento") || ""} enviado.`.trim() : "");
  const [activityType, setActivityType] = useState<"nota" | "contato" | "agendamento">("contato");
  const [initialNextAction] = useState(() => lead.proxima_acao_em && Date.parse(lead.proxima_acao_em) > Date.now() ? isoToLocalInput(lead.proxima_acao_em) : "");
  const [nextAction, setNextAction] = useState(initialNextAction);
  const [priority, setPriority] = useState<LeadPriority>(lead.prioridade);
  const [responsibleId, setResponsibleId] = useState(lead.responsavel_id || "");
  const [summary, setSummary] = useState(lead.resumo_status || "");
  const originalContact: LeadContactInput = { nome: lead.nome, email: lead.email || "", telefone: lead.telefone || "", segmento: lead.segmento, tipoProjeto: lead.tipo_projeto || "", empresa: lead.empresa || "", cargo: lead.cargo || "" };
  const [contact, setContact] = useState(originalContact);
  const [editingContact, setEditingContact] = useState(false);
  const [duplicates, setDuplicates] = useState<NonNullable<Awaited<ReturnType<typeof findLeadDuplicates>>["duplicates"]>>([]);
  const [timeline, setTimeline] = useState(activities);
  const [hasMore, setHasMore] = useState(hasMoreActivities);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const historyRequestRef = useRef<symbol | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [savedAttendance, setSavedAttendance] = useState(false);
  const attendanceDirty = !savedAttendance && Boolean(note || status !== lead.status || nextAction !== initialNextAction || reason !== (lead.motivo_desqualificacao || ""));
  const operationsDirty = priority !== lead.prioridade || responsibleId !== (lead.responsavel_id || "") || summary !== (lead.resumo_status || "");
  const contactDirty = editingContact && JSON.stringify(contact) !== JSON.stringify(originalContact);
  const confirmLeave = useUnsavedChanges(attendanceDirty || operationsDirty || contactDirty);

  useEffect(() => { if (!lead.visualizado_em) void markLeadViewed(lead.id); }, [lead.id, lead.visualizado_em]);
  useEffect(() => {
    historyRequestRef.current = null;
    setTimeline(activities);
    setHasMore(hasMoreActivities);
    setLoadingHistory(false);
    return () => { historyRequestRef.current = null; };
  }, [activities, hasMoreActivities]);

  function run(action: () => Promise<{ ok: boolean; error?: string }>, onSuccess?: () => void) {
    setError(null); setSuccess(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (!result.ok) { setError(result.error || "Não foi possível concluir a ação."); return; }
        onSuccess?.(); setSuccess("Alterações salvas."); router.refresh();
      } catch { setError("Não foi possível salvar. Suas alterações continuam aqui para tentar novamente."); }
    });
  }

  async function olderActivities() {
    const last = timeline.at(-1);
    if (!last || historyRequestRef.current) return;
    const request = Symbol();
    historyRequestRef.current = request;
    setLoadingHistory(true);
    try {
      const result = await loadLeadActivities(lead.id, { createdAt: last.created_at, id: last.id });
      if (historyRequestRef.current !== request) return;
      if (!result.ok) { setError(result.error || "Histórico indisponível."); return; }
      setTimeline((current) => [...current, ...result.activities.filter((row) => !current.some((old) => old.id === row.id))]);
      setHasMore(result.hasMore);
    } catch {
      if (historyRequestRef.current === request) setError("Não foi possível carregar as atividades anteriores.");
    } finally {
      if (historyRequestRef.current === request) {
        historyRequestRef.current = null;
        setLoadingHistory(false);
      }
    }
  }

  const phoneDigits = normalizeLeadPhone(lead.telefone);
  const terminal = isClosed(status);
  const utmEntries = Object.entries(lead.utm || {}).filter(([, value]) => value);
  const backPath = leadsReturnTo(params.get("returnTo"));
  const detailHref = leadHref(lead.id, backPath);
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href={backPath} className="inline-flex min-h-11 items-center text-sm text-neutral-500 hover:text-neutral-900">← Voltar para leads</Link>
          <h1 className="mt-2 text-2xl font-semibold text-neutral-900">{lead.nome}</h1>
          <p className="text-sm text-neutral-500">Recebido em {LEAD_DATE_MEDIUM.format(new Date(lead.criado_em))} · {STATUS.find((item) => item.value === lead.status)?.label}</p>
          <p className={`mt-3 inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm ${lead.proxima_acao_em && new Date(lead.proxima_acao_em) < new Date() && !isClosed(lead.status) ? "bg-red-50 font-medium text-red-800" : "bg-neutral-100 text-neutral-700"}`}><Clock3 className="h-4 w-4" /> Próxima ação: {lead.proxima_acao_em ? LEAD_DATE_SHORT.format(new Date(lead.proxima_acao_em)) : "não agendada"}</p>
        </div>
        <div className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto sm:flex-wrap">
          {phoneDigits && <a href={`tel:+${phoneDigits}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-neutral-300 bg-white px-3 text-sm font-medium"><Phone className="h-4 w-4" /> Ligar</a>}
          {phoneDigits && <a href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-neutral-950 px-3 text-sm font-medium text-white"><MessageCircle className="h-4 w-4" /> WhatsApp</a>}
          {lead.email && <a href={`mailto:${lead.email}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-neutral-300 bg-white px-3 text-sm font-medium"><Mail className="h-4 w-4" /> Email</a>}
        </div>
      </div>
      {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {success && <p role="status" className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{success}</p>}
      {sectionErrors.map((message) => <p key={message} role="alert" className="rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{message}</p>)}
      <div className="grid gap-6 xl:grid-cols-[1.1fr_.9fr]">
        <div className="space-y-5">
          <section id="atendimento" className="rounded-lg border border-neutral-200 bg-white p-5">
            <h2 className="font-medium text-neutral-900">Registrar atendimento</h2>
            <form className="mt-4" onSubmit={(event) => {
              event.preventDefault();
              run(() => activityType === "agendamento" ? setLeadNextAction(lead.id, localInputToIso(nextAction)) : activityType === "nota" ? registerLeadActivity(lead.id, "nota", note) : registerLeadAttendance(lead.id, { nota: note, status, proximaAcaoEm: localInputToIso(nextAction), motivo: reason }), () => { setNote(""); setSavedAttendance(true); if (terminal) setNextAction(""); });
            }}>
              <fieldset disabled={isPending} className="space-y-3" onChange={() => setSavedAttendance(false)}>
                <Field label="Tipo de registro"><select value={activityType} onChange={(event) => setActivityType(event.target.value as "nota" | "contato" | "agendamento")} className={INPUT_CLASS}><option value="contato">Contato realizado</option><option value="nota">Nota interna</option><option value="agendamento" disabled={isClosed(lead.status)}>Agendar sem contato realizado</option></select></Field>
                {activityType !== "agendamento" && <Field label={activityType === "contato" ? "Resultado do contato" : "Nota"}><textarea required maxLength={4000} value={note} onChange={(event) => setNote(event.target.value)} placeholder="O que ficou combinado?" className={`${INPUT_CLASS} min-h-24 py-2`} /></Field>}
                {activityType === "contato" && <>
                  <Field label="Etapa após o contato"><select value={status} onChange={(event) => setStatus(event.target.value as LeadStatus)} className={INPUT_CLASS}>{STATUS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></Field>
                  {status === "desqualificado" && <Field label="Motivo da desqualificação"><textarea required maxLength={1000} value={reason} onChange={(event) => setReason(event.target.value)} className={`${INPUT_CLASS} min-h-20 py-2`} /></Field>}
                  {!terminal ? <Field label="Próximo contato (deixe vazio para concluir a pendência)"><input type="datetime-local" value={nextAction} onChange={(event) => setNextAction(event.target.value)} className={INPUT_CLASS} /></Field> : <p className="text-xs text-neutral-500">Ao encerrar, a próxima ação será concluída.</p>}
                </>}
                {activityType === "agendamento" && <Field label="Data do próximo contato (vazio remove agendamento)"><input type="datetime-local" value={nextAction} onChange={(event) => setNextAction(event.target.value)} className={INPUT_CLASS} /></Field>}
                <button className="min-h-11 rounded-md bg-neutral-950 px-4 text-sm text-white disabled:opacity-50">{isPending ? "Salvando…" : activityType === "agendamento" ? "Salvar agendamento" : activityType === "nota" ? "Salvar nota" : "Salvar atendimento e próximo passo"}</button>
              </fieldset>
            </form>
          </section>
          <section className="rounded-lg border border-neutral-200 bg-white p-5">
            <h2 className="font-medium text-neutral-900">Linha do tempo</h2>
            <ol className="mt-5 space-y-4 border-l border-neutral-200 pl-5">
              {timeline.length === 0 ? <li className="text-sm text-neutral-500">Nenhuma atividade registrada.</li> : timeline.map((activity) => <li key={activity.id} className="relative text-sm"><span className="absolute -left-[25px] top-1 h-2 w-2 rounded-full bg-neutral-900" /><p className="font-medium text-neutral-900">{activity.action}</p><p className="text-xs text-neutral-500">{LEAD_DATE_SHORT.format(new Date(activity.created_at))} · {activity.user_name || "Admin"}</p><ActivityDetails details={activity.details} responsibles={responsibles} returnTo={detailHref} /></li>)}
            </ol>
            {hasMore && <button type="button" disabled={loadingHistory} onClick={olderActivities} className="mt-4 min-h-11 rounded border px-3 text-sm">{loadingHistory ? "Carregando…" : "Carregar anteriores"}</button>}
          </section>
          <details className="rounded-lg border border-neutral-200 bg-white p-5">
            <summary className="min-h-11 cursor-pointer font-medium">Origem e contexto</summary>
            <dl className="mt-3 grid gap-4 text-sm sm:grid-cols-2"><Info label="Solicitação" value={lead.tipo_captacao === "material" ? "Download de material" : "Contato comercial"} /><Info label="Canal" value={lead.canal} /><Info label="Página de conversão" value={lead.pagina_origem} /><Info label="Landing page" value={lead.landing_page} /><Info label="CTA" value={lead.cta_location} /><Info label="Referrer" value={lead.referrer} /><Info label="UTMs" value={utmEntries.map(([key, value]) => `${key}: ${value}`).join(" · ") || null} /></dl>
            {contextLinks.post && <Link href={contextLinks.post.href} className="mt-3 block text-sm underline">{contextLinks.post.label}</Link>}
            {contextLinks.pauta && <Link href={contextLinks.pauta.href} className="mt-3 block text-sm underline">{contextLinks.pauta.label}</Link>}
            {lead.mensagem && <p className="mt-4 whitespace-pre-wrap rounded bg-neutral-50 p-3 text-sm">{lead.mensagem}</p>}
          </details>
        </div>
        <div className="space-y-5">
          <section className="rounded-lg border border-neutral-200 bg-white p-5">
            <h2 className="font-medium">Contato</h2>
            {!editingContact ? <><dl className="mt-4 grid gap-3 text-sm"><Info label="Telefone" value={lead.telefone} /><Info label="Email" value={lead.email} /><Info label="Segmento" value={lead.segmento.replace("nao_definido", "não definido")} /><Info label="Projeto" value={lead.tipo_projeto} /><Info label="Área da obra" value={lead.area_obra_m2 ? `${lead.area_obra_m2} m²` : null} /><Info label="Terreno" value={lead.terreno_adquirido === "sim" ? "já adquirido" : lead.terreno_adquirido === "nao" ? "ainda não" : null} /><Info label="Empresa / cargo" value={[lead.empresa, lead.cargo].filter(Boolean).join(" · ") || null} /></dl><button type="button" className="mt-3 min-h-11 text-sm underline" onClick={() => { setContact(originalContact); setEditingContact(true); }}>Editar contato</button></> : <form className="mt-4 space-y-3" onSubmit={(event) => { event.preventDefault(); run(() => updateLeadContact(lead.id, contact), () => setEditingContact(false)); }}><fieldset disabled={isPending} className="space-y-3">
              <Field label="Nome"><input required maxLength={160} value={contact.nome} onChange={(event) => setContact({ ...contact, nome: event.target.value })} className={INPUT_CLASS} /></Field>
              <Field label="Email"><input type="email" maxLength={254} value={contact.email} onChange={(event) => setContact({ ...contact, email: event.target.value })} className={INPUT_CLASS} /></Field>
              <Field label="Telefone"><input type="tel" maxLength={40} value={contact.telefone} onChange={(event) => setContact({ ...contact, telefone: event.target.value })} className={INPUT_CLASS} /></Field>
              <Field label="Segmento"><select value={contact.segmento} onChange={(event) => setContact({ ...contact, segmento: event.target.value as LeadContactInput["segmento"] })} className={INPUT_CLASS}><option value="nao_definido">Não definido</option><option value="residencial">Residencial</option><option value="comercial">Comercial</option></select></Field>
              <Field label="Tipo de projeto"><input maxLength={160} value={contact.tipoProjeto} onChange={(event) => setContact({ ...contact, tipoProjeto: event.target.value })} className={INPUT_CLASS} /></Field>
              <Field label="Empresa"><input maxLength={200} value={contact.empresa} onChange={(event) => setContact({ ...contact, empresa: event.target.value })} className={INPUT_CLASS} /></Field>
              <Field label="Cargo"><input maxLength={160} value={contact.cargo} onChange={(event) => setContact({ ...contact, cargo: event.target.value })} className={INPUT_CLASS} /></Field>
              <div className="flex gap-3"><button className="min-h-11 rounded bg-neutral-950 px-3 text-sm text-white">Salvar contato</button><button type="button" className="min-h-11 px-2 text-sm" onClick={() => setEditingContact(false)}>Cancelar</button></div>
            </fieldset></form>}
            <button type="button" disabled={isPending} className="min-h-11 text-sm underline" onClick={() => startTransition(async () => { try { const result = await findLeadDuplicates(contact.email, contact.telefone); if (!result.ok) { setError(result.error || "Falha na busca."); return; } const matches = (result.duplicates || []).filter((item) => item.id !== lead.id); setDuplicates(matches); setSuccess(matches.length ? "Revise os contatos semelhantes abaixo. Nenhum registro foi unido." : "Nenhum contato semelhante encontrado."); } catch { setError("Não foi possível verificar contatos semelhantes."); } })}>Verificar contatos semelhantes</button>
            {duplicates.map((item) => <Link key={item.id} href={leadHref(item.id, backPath)} className="block rounded border border-amber-200 bg-amber-50 p-2 text-sm underline">Possível duplicado: {item.nome} · {item.email || item.telefone}</Link>)}
          </section>
          <section className="rounded-lg border border-neutral-200 bg-white p-5">
            <h2 className="font-medium">Organização do atendimento</h2>
            <fieldset disabled={isPending} className="mt-4 space-y-3">
              <Field label="Resumo operacional"><textarea value={summary} onChange={(event) => setSummary(event.target.value)} maxLength={500} placeholder="Contexto curto para a equipe" className={`${INPUT_CLASS} min-h-20 py-2`} /></Field>
              <Field label="Responsável"><select value={responsibleId} onChange={(event) => setResponsibleId(event.target.value)} className={INPUT_CLASS}><option value="">Sem responsável</option>{responsibles.map((item) => <option key={item.id} value={item.id} disabled={!item.ativo}>{item.nome}{item.ativo ? "" : " (inativo)"}</option>)}</select></Field>
              <Field label="Prioridade"><select value={priority} onChange={(event) => setPriority(event.target.value as LeadPriority)} className={INPUT_CLASS}><option value="normal">Normal</option><option value="alta">Alta</option><option value="urgente">Urgente</option></select></Field>
              <button disabled={!operationsDirty} onClick={() => run(() => updateLeadOperations(lead.id, { responsavelId: responsibleId || undefined, prioridade: priority, resumoStatus: summary }))} className="min-h-11 rounded border px-3 text-sm disabled:opacity-50">Salvar organização</button>
            </fieldset>
          </section>
          <LeadArtifacts leadId={lead.id} artifacts={artifacts} onError={setError} onSuccess={(message) => { setSuccess(message); router.refresh(); }} />
          <CommercialLinks title="Orçamentos" records={budgets} returnTo={detailHref} empty="Nenhum orçamento vinculado." />
          {proposals.length > 0 && <CommercialLinks title="Propostas anteriores" records={proposals} empty="" />}
          <Link href={commercialHref(`/admin/orcamentos/novo/form?lead=${lead.id}`, detailHref)} className="block min-h-11 rounded-md bg-neutral-950 px-4 py-3 text-center text-sm font-medium text-white">Criar orçamento</Link>
          {privacyPanel}
          <div className="border-t border-neutral-200 pt-4"><button disabled={isPending} onClick={() => {
            if (!confirmLeave()) return;
            if (!lead.arquivado_em && !window.confirm(`Arquivar “${lead.nome}”? Ele sai da fila de leads.`)) return;
            run(() => setLeadArchived(lead.id, !lead.arquivado_em), () => router.push(backPath));
          }} className="inline-flex min-h-11 items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900"><Archive className="h-4 w-4" /> {lead.arquivado_em ? "Reabrir lead" : "Arquivar lead"}</button></div>
        </div>
      </div>
    </div>
  );
}

function ActivityDetails({ details, responsibles, returnTo }: { details: Record<string, unknown> | null; responsibles: LeadResponsible[]; returnTo: string }) {
  if (!details) return null;
  const stage = (value: unknown) => STATUS.find((item) => item.value === value)?.label || String(value || "—");
  const nextAction = typeof details.proxima_acao_em === "string" ? new Date(details.proxima_acao_em) : null;
  return <div className="mt-1 space-y-1 text-neutral-700">
    {details.status_novo !== undefined && <p>{stage(details.status_anterior)} → {stage(details.status_novo)}</p>}
    {typeof details.motivo_desqualificacao === "string" && <p>Motivo: {details.motivo_desqualificacao}</p>}
    {typeof details.nota === "string" && <p className="whitespace-pre-wrap">{details.nota}</p>}
    {"proxima_acao_em" in details && <p>Próxima ação: {nextAction && !Number.isNaN(nextAction.getTime()) ? LEAD_DATE_SHORT.format(nextAction) : "concluída / sem agendamento"}</p>}
    {"responsavel_id" in details && <p>Responsável: {responsibles.find((item) => item.id === details.responsavel_id)?.nome || (details.responsavel_id ? "Integrante anterior" : "sem responsável")}</p>}
    {typeof details.prioridade === "string" && <p>Prioridade: {details.prioridade}</p>}
    {typeof details.resumo_status === "string" && <p className="whitespace-pre-wrap">{details.resumo_status}</p>}
    {typeof details.orcamento_id === "string" && <Link href={commercialHref(`/admin/orcamentos/${details.orcamento_id}`, returnTo)} className="underline">Abrir orçamento</Link>}
    {details.tipo === "contato_atualizado" && <p>Dados de contato revisados.</p>}
  </div>;
}

function Info({ label, value }: { label: string; value: string | null }) {
  return <div className="min-w-0"><dt className="text-xs font-medium uppercase tracking-wide text-neutral-400">{label}</dt><dd className="mt-1 break-words capitalize text-neutral-800">{value || "—"}</dd></div>;
}

function CommercialLinks({ title, records, empty, returnTo }: { title: string; records: LinkedCommercialRecord[]; empty: string; returnTo?: string }) {
  return <section className="rounded-lg border border-neutral-200 bg-white p-5"><h2 className="font-medium text-neutral-900">{title}</h2><div className="mt-3 space-y-2">{records.length === 0 ? <p className="text-sm text-neutral-500">{empty}</p> : records.map((record) => record.href ? <Link key={record.id} href={returnTo ? commercialHref(record.href, returnTo) : record.href} className="flex justify-between text-sm underline"><span>{record.label}</span><span>{record.status}</span></Link> : <div key={record.id} className="flex justify-between text-sm"><span>{record.label}</span><span>{record.status}</span></div>)}</div></section>;
}

function LeadArtifacts({
  leadId,
  artifacts,
  onError,
  onSuccess,
}: {
  leadId: string;
  artifacts: LeadArtifact[];
  onError: (message: string | null) => void;
  onSuccess: (message: string) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [linkType, setLinkType] = useState<"drive_folder" | "external_link">("drive_folder");
  const [linkName, setLinkName] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function uploadFile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) return;
    const form = event.currentTarget;
    onError(null);
    setBusyId("upload");
    let artifactId: string | undefined;
    try {
      const prepared = await prepareLeadUpload(leadId, {
        name: file.name,
        type: file.type,
        size: file.size,
      });
      artifactId = prepared.id;
      if (!prepared.ok || !artifactId || !prepared.upload) {
        throw new Error(prepared.error || "Não foi possível preparar o upload.");
      }
      const supabase = createClient();
      const { error: uploadError } = await supabase.storage
        .from("lead-files")
        .uploadToSignedUrl(prepared.upload.path, prepared.upload.token, file, {
          contentType: file.type,
        });
      if (uploadError) throw uploadError;
      const finalized = await finalizeLeadUpload(artifactId);
      if (!finalized.ok) throw new Error(finalized.error || "Não foi possível confirmar o upload.");
      setFile(null);
      form.reset();
      onSuccess("Arquivo enviado com segurança.");
    } catch (uploadError) {
      if (artifactId) await cancelLeadUpload(artifactId);
      onError(uploadError instanceof Error ? uploadError.message : "Falha ao enviar o arquivo.");
    } finally {
      setBusyId(null);
    }
  }

  async function addExternalLink(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onError(null);
    setBusyId("link");
    const result = await createLeadExternalArtifact(leadId, linkType, linkName, linkUrl);
    setBusyId(null);
    if (!result.ok) {
      onError(result.error || "Não foi possível vincular o arquivo.");
      return;
    }
    setLinkName("");
    setLinkUrl("");
    onSuccess("Vínculo adicionado ao lead.");
  }

  async function openArtifact(artifact: LeadArtifact) {
    const opened = window.open("about:blank", "_blank");
    if (opened) opened.opener = null;
    setBusyId(artifact.id); onError(null);
    try {
      const result = await getLeadArtifactUrl(artifact.id);
      if (!result.ok || !result.url) throw new Error(result.error || "Não foi possível abrir o arquivo.");
      if (opened) opened.location.replace(result.url);
      else window.location.assign(result.url);
    } catch (error) { opened?.close(); onError(error instanceof Error ? error.message : "Falha ao abrir arquivo."); }
    finally { setBusyId(null); }
  }

  async function removeArtifact(artifact: LeadArtifact) {
    if (!window.confirm(`Remover “${artifact.nome}” deste lead?`)) return;
    setBusyId(artifact.id);
    onError(null);
    const result = await deleteLeadArtifact(artifact.id);
    setBusyId(null);
    if (!result.ok) {
      onError(result.error || "Não foi possível remover o arquivo.");
      return;
    }
    onSuccess("Arquivo removido do lead.");
  }

  return (
    <section className="rounded-lg border border-neutral-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-medium text-neutral-900">Arquivos e links</h2>
          <p className="mt-1 text-xs text-neutral-500">Envie arquivos de até 6 MB ou vincule uma pasta para compartilhar documentos maiores.</p>
        </div>
        <span className="text-xs tabular-nums text-neutral-400">{artifacts.length}</span>
      </div>

      <div className="mt-4 space-y-2">
        {artifacts.length === 0 ? <p className="rounded-md bg-neutral-50 px-3 py-4 text-sm text-neutral-500">Nenhum arquivo vinculado.</p> : artifacts.map((artifact) => (
          <div key={artifact.id} className="flex items-center gap-3 rounded-md border border-neutral-200 p-3">
            {artifact.tipo === "drive_folder" ? <FolderOpen className="h-4 w-4 shrink-0 text-neutral-500" /> : artifact.tipo === "upload" ? <FileText className="h-4 w-4 shrink-0 text-neutral-500" /> : <Link2 className="h-4 w-4 shrink-0 text-neutral-500" />}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-neutral-800">{artifact.nome}</p>
              <p className="text-[11px] text-neutral-500">{artifact.estado === "pending" ? "Upload pendente" : artifact.tipo === "upload" && artifact.size_bytes ? `${(artifact.size_bytes / 1024 / 1024).toFixed(1)} MB` : artifact.tipo === "drive_folder" ? "Pasta do Drive" : "Link externo"}</p>
            </div>
            <button type="button" disabled={busyId === artifact.id || artifact.estado === "pending"} onClick={() => openArtifact(artifact)} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-40" aria-label={`Abrir ${artifact.nome}`}><ExternalLink className="h-4 w-4" /></button>
            <button type="button" disabled={busyId === artifact.id} onClick={() => removeArtifact(artifact)} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded text-neutral-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-40" aria-label={`Remover ${artifact.nome}`}><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>

      <details className="mt-4 border-t border-neutral-200 pt-4">
        <summary className="cursor-pointer text-sm font-medium text-neutral-800">Adicionar arquivo ou link</summary>
        <div className="mt-4 grid gap-5">
          <form onSubmit={uploadFile} className="space-y-3">
            <Field label="Upload direto (até 6 MB)"><input type="file" accept=".pdf,.docx,.xlsx,.jpg,.jpeg,.png,.webp" onChange={(event) => setFile(event.target.files?.[0] || null)} className="block w-full text-sm text-neutral-600 file:mr-3 file:rounded-md file:border-0 file:bg-neutral-100 file:px-3 file:py-2 file:text-sm file:font-medium" /></Field>
            <button disabled={!file || busyId !== null} className="inline-flex items-center gap-2 rounded-md border border-neutral-300 px-3 py-2 text-sm disabled:opacity-40"><Upload className="h-4 w-4" /> {busyId === "upload" ? "Enviando…" : "Enviar arquivo"}</button>
          </form>
          <form onSubmit={addExternalLink} className="grid gap-3 border-t border-neutral-200 pt-4">
            <div className="grid gap-3 sm:grid-cols-[.8fr_1.2fr]"><Field label="Tipo"><select value={linkType} onChange={(event) => setLinkType(event.target.value as "drive_folder" | "external_link")} className={INPUT_CLASS}><option value="drive_folder">Pasta do Drive</option><option value="external_link">Outro link</option></select></Field><Field label="Nome"><input required value={linkName} onChange={(event) => setLinkName(event.target.value)} maxLength={180} className={INPUT_CLASS} placeholder="Ex.: documentos da obra" /></Field></div>
            <Field label="URL HTTPS"><input required type="url" value={linkUrl} onChange={(event) => setLinkUrl(event.target.value)} className={INPUT_CLASS} placeholder="https://drive.google.com/…" /></Field>
            <button disabled={busyId !== null} className="inline-flex w-fit items-center gap-2 rounded-md border border-neutral-300 px-3 py-2 text-sm disabled:opacity-40"><Link2 className="h-4 w-4" /> {busyId === "link" ? "Vinculando…" : "Vincular"}</button>
          </form>
        </div>
      </details>
    </section>
  );
}
