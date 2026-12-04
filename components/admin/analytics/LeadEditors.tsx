"use client";

import { useEffect, useRef, useState } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { BellOff, BellPlus, BellRing, CalendarDays, MessageCircle } from "lucide-react";
import { updateLeadContact, type LeadContactInput, type LeadPreviewDetails } from "@/app/admin/leads/actions";
import type { LeadPriority, LeadResponsible, LeadSegment } from "@/types/analytics";

// Editores inline compartilhados pelo card do Kanban e pela prévia do lead.
// Campos operacionais salvam ao sair do campo (blur/change); contato salva
// por botão, porque a validação cruza nome, telefone e email.

export const PRIORITY_OPTIONS: Array<{ value: LeadPriority; label: string }> = [
  { value: "normal", label: "Normal" },
  { value: "alta", label: "Alta" },
  { value: "urgente", label: "Urgente" },
];

const PRIORITY_CLASS: Record<LeadPriority, string> = {
  urgente: "border-red-300 bg-red-50 text-red-800",
  alta: "border-amber-300 bg-amber-50 text-amber-800",
  normal: "border-neutral-200 bg-neutral-50 text-neutral-600",
};

const SUMMARY_MAX = 500;

export function InlineSummary({ value, label, rows = 3, onSave, className = "", compact = false }: {
  value: string | null;
  label: string;
  rows?: number;
  onSave: (value: string) => Promise<boolean>;
  className?: string;
  compact?: boolean;
}) {
  const [draft, setDraft] = useState(value || "");
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const cancelRef = useRef(false);

  useEffect(() => {
    if (!isEditing) setDraft(value || "");
  }, [value, isEditing]);

  async function commit(next: string) {
    setIsEditing(false);
    if (cancelRef.current) {
      cancelRef.current = false;
      setDraft(value || "");
      return;
    }
    const trimmed = next.trim();
    if (trimmed === (value || "").trim()) return;
    setIsSaving(true);
    const ok = await onSave(trimmed);
    setIsSaving(false);
    if (!ok) setDraft(value || "");
  }

  // No card, fora da edição, o texto aparece inteiro (até 4 linhas) sem barra
  // de rolagem; o placeholder só surge ao passar o mouse no card.
  if (compact && !isEditing) {
    return <button
      type="button"
      aria-label={label}
      onClick={() => setIsEditing(true)}
      className={`relative z-20 block w-full rounded-md px-2 py-1 text-left text-xs leading-relaxed hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-neutral-900 ${draft ? "text-neutral-700" : "text-neutral-300 group-hover:text-neutral-400"}`}
    >
      <span className="line-clamp-4 whitespace-pre-line">{draft || "+ descrição"}</span>
      {isSaving && <span role="status" className="text-[10px] text-neutral-400"> Salvando…</span>}
    </button>;
  }

  return <div className="relative z-20">
    <textarea
      autoFocus={compact}
      value={draft}
      rows={compact ? 4 : rows}
      maxLength={SUMMARY_MAX}
      aria-label={label}
      placeholder="Adicionar descrição…"
      onFocus={() => setIsEditing(true)}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={(event) => void commit(event.currentTarget.value)}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          cancelRef.current = true;
          event.currentTarget.blur();
        }
        if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) event.currentTarget.blur();
      }}
      className={`block w-full resize-none rounded-md border border-transparent bg-transparent px-2 py-1.5 text-xs leading-relaxed text-neutral-700 placeholder:text-neutral-400 hover:border-neutral-200 hover:bg-neutral-50 focus:border-neutral-900 focus:bg-white focus:outline-none ${className}`}
    />
    {isSaving && <span role="status" className="absolute bottom-1 right-2 text-[10px] text-neutral-400">Salvando…</span>}
  </div>;
}

export function PrioritySelect({ value, label, disabled, onChange, size = "sm" }: {
  value: LeadPriority;
  label: string;
  disabled?: boolean;
  onChange: (value: LeadPriority) => void;
  size?: "sm" | "md";
}) {
  const sizing = size === "sm" ? "min-h-7 shrink-0 px-2 text-[11px]" : "min-h-11 px-3 text-sm";
  return <select
    value={value}
    disabled={disabled}
    aria-label={label}
    onChange={(event) => onChange(event.target.value as LeadPriority)}
    className={`relative z-20 rounded-full border font-medium focus-visible:outline-2 focus-visible:outline-neutral-900 disabled:opacity-50 ${sizing} ${PRIORITY_CLASS[value]}`}
  >
    {PRIORITY_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
  </select>;
}

export function ResponsibleSelect({ value, responsibles, label, disabled, onChange, size = "sm" }: {
  value: string | null;
  responsibles: LeadResponsible[];
  label: string;
  disabled?: boolean;
  onChange: (responsible: { id: string; nome: string } | null) => void;
  size?: "sm" | "md";
}) {
  const sizing = size === "sm"
    ? "min-h-7 min-w-0 flex-1 border-transparent bg-transparent px-1 text-right text-[11px] text-neutral-500 hover:border-neutral-200"
    : "min-h-11 w-full border-neutral-300 bg-white px-3 text-sm text-neutral-900";
  return <select
    value={value || ""}
    disabled={disabled}
    aria-label={label}
    onChange={(event) => {
      const found = responsibles.find((item) => item.id === event.target.value);
      onChange(found ? { id: found.id, nome: found.nome } : null);
    }}
    className={`relative z-20 truncate rounded-md border focus-visible:outline-2 focus-visible:outline-neutral-900 disabled:opacity-50 ${sizing}`}
  >
    <option value="">Sem responsável</option>
    {responsibles.map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
  </select>;
}

export const TAG_SUGGESTIONS_ID = "lead-tag-suggestions";
const TAG_MAX = 10;
const TAG_LENGTH = 30;

// Tags livres: Enter ou vírgula adiciona, × remove. Sugestões vêm do datalist
// montado pela fila com as tags já usadas.
export function TagEditor({ tags, label, onChange, compact = false }: {
  tags: string[];
  label: string;
  onChange: (tags: string[]) => void;
  compact?: boolean;
}) {
  const [draft, setDraft] = useState("");
  function add(raw: string) {
    const tag = raw.trim().toLowerCase().slice(0, TAG_LENGTH);
    setDraft("");
    if (!tag || tags.includes(tag) || tags.length >= TAG_MAX) return;
    onChange([...tags, tag]);
  }
  const chip = compact ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-1 text-xs";
  return <div className="relative z-20 flex flex-wrap items-center gap-1">
    {tags.map((tag) => <span key={tag} className={`inline-flex items-center gap-1 rounded-full bg-sky-50 font-medium text-sky-800 ring-1 ring-sky-200 ${chip}`}>
      {tag}
      <button type="button" aria-label={`Remover tag ${tag}`} onClick={() => onChange(tags.filter((item) => item !== tag))} className="rounded-full leading-none text-sky-500 hover:text-sky-900">×</button>
    </span>)}
    {tags.length < TAG_MAX && <input
      value={draft}
      list={TAG_SUGGESTIONS_ID}
      maxLength={TAG_LENGTH}
      aria-label={label}
      placeholder={compact ? "+ tag" : tags.length ? "+ tag" : "Adicionar tag…"}
      onChange={(event) => {
        const value = event.target.value;
        if (value.endsWith(",")) add(value.slice(0, -1)); else setDraft(value);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") { event.preventDefault(); add(draft); }
        if (event.key === "Escape") { event.stopPropagation(); setDraft(""); event.currentTarget.blur(); }
        if (event.key === "Backspace" && !draft && tags.length) onChange(tags.slice(0, -1));
      }}
      onBlur={() => { if (draft.trim()) add(draft); }}
      className={`min-w-[5rem] flex-1 rounded-md border border-transparent bg-transparent px-1.5 text-neutral-700 placeholder:text-neutral-400 hover:border-neutral-200 focus:border-neutral-900 focus:bg-white focus:outline-none ${compact ? "min-h-6 text-[11px] placeholder:text-neutral-300 group-hover:placeholder:text-neutral-400" : "min-h-9 text-sm"}`}
    />}
  </div>;
}

const CONTACT_INPUT = "min-h-11 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm text-neutral-900 outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-200";

export function LeadContactEditor({ lead, details, onSaved }: {
  lead: { id: string; nome: string; email: string | null; telefone: string | null };
  details: LeadPreviewDetails | null;
  onSaved: (patch: { nome: string; email: string | null; telefone: string | null }) => void;
}) {
  const original: LeadContactInput = {
    nome: lead.nome,
    email: lead.email || "",
    telefone: lead.telefone || "",
    segmento: (details?.segmento || "nao_definido") as LeadSegment,
    tipoProjeto: details?.tipo_projeto || "",
    empresa: details?.empresa || "",
    cargo: details?.cargo || "",
  };
  const [form, setForm] = useState(original);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; failed: boolean } | null>(null);
  const detailsLoaded = Boolean(details);

  // Os campos de segmento, projeto, empresa e cargo chegam depois, com a prévia.
  useEffect(() => {
    if (!details) return;
    setForm((current) => ({
      ...current,
      segmento: details.segmento as LeadSegment,
      tipoProjeto: details.tipo_projeto || "",
      empresa: details.empresa || "",
      cargo: details.cargo || "",
    }));
  }, [details]);

  const isDirty = detailsLoaded && JSON.stringify(form) !== JSON.stringify(original);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setIsSaving(true);
    setMessage(null);
    try {
      const result = await updateLeadContact(lead.id, form);
      if (!result.ok) throw new Error(result.error || "Não foi possível salvar o contato.");
      onSaved({ nome: form.nome.trim(), email: form.email.trim().toLowerCase() || null, telefone: form.telefone.trim() || null });
      setMessage({ text: "Contato salvo.", failed: false });
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "Falha de conexão. Tente novamente.", failed: true });
    } finally {
      setIsSaving(false);
    }
  }

  const set = (key: keyof LeadContactInput) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  return <form onSubmit={save} className="space-y-3">
    <div className="grid grid-cols-2 gap-3">
      <ContactField label="Nome" className="col-span-2"><input required value={form.nome} onChange={set("nome")} className={CONTACT_INPUT} /></ContactField>
      <ContactField label="Telefone"><input inputMode="tel" value={form.telefone} onChange={set("telefone")} className={CONTACT_INPUT} /></ContactField>
      <ContactField label="Email"><input type="email" value={form.email} onChange={set("email")} className={CONTACT_INPUT} /></ContactField>
      <ContactField label="Empresa"><input value={form.empresa} disabled={!detailsLoaded} onChange={set("empresa")} className={CONTACT_INPUT} /></ContactField>
      <ContactField label="Cargo"><input value={form.cargo} disabled={!detailsLoaded} onChange={set("cargo")} className={CONTACT_INPUT} /></ContactField>
      <ContactField label="Segmento">
        <select value={form.segmento} disabled={!detailsLoaded} onChange={set("segmento")} className={CONTACT_INPUT}>
          <option value="nao_definido">Não definido</option><option value="residencial">Residencial</option><option value="comercial">Comercial</option>
        </select>
      </ContactField>
      <ContactField label="Tipo de projeto"><input value={form.tipoProjeto} disabled={!detailsLoaded} onChange={set("tipoProjeto")} className={CONTACT_INPUT} /></ContactField>
    </div>
    <div className="flex items-center justify-between gap-3">
      {message ? <p role={message.failed ? "alert" : "status"} className={`text-xs ${message.failed ? "text-red-700" : "text-emerald-700"}`}>{message.text}</p> : <span />}
      <button disabled={!isDirty || isSaving} className="min-h-11 rounded-md bg-neutral-900 px-4 text-sm font-medium text-white disabled:opacity-40">{isSaving ? "Salvando…" : "Salvar contato"}</button>
    </div>
  </form>;
}

function ContactField({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return <label className={`space-y-1 text-xs font-medium text-neutral-600 ${className}`}><span>{label}</span>{children}</label>;
}

// ── Retomada de contato ────────────────────────────────────────────────────
// Dois chips no rodapé do card e na prévia: quando foi o último contato e quando
// retomar. A data de retomada é a proxima_acao_em; no dia, o cron de push (028)
// avisa o responsável. Atalhos marcam 9h do dia escolhido, no fuso do navegador.

const DAY_MS = 86_400_000;
const FOLLOW_UP_HOUR = 9;
const WEEKDAY = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" });
const SHORT_DAY = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" });

const FOLLOW_UP_SHORTCUTS: Array<{ days: number; label: string }> = [
  { days: 1, label: "Amanhã" },
  { days: 3, label: "Em 3 dias" },
  { days: 7, label: "Em 1 semana" },
  { days: 14, label: "Em 2 semanas" },
  { days: 30, label: "Em 1 mês" },
];

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export function followUpAt(days: number, now = new Date()): string {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, FOLLOW_UP_HOUR);
  return date.toISOString();
}

function dayDiff(iso: string, now: Date): number {
  return Math.round((startOfDay(new Date(iso)) - startOfDay(now)) / DAY_MS);
}

export type FollowUpTone = "none" | "overdue" | "today" | "soon" | "later";

export function followUpMeta(iso: string | null, now = new Date()): { tone: FollowUpTone; label: string } {
  if (!iso || Number.isNaN(Date.parse(iso))) return { tone: "none", label: "Retomar" };
  const diff = dayDiff(iso, now);
  if (diff < 0) return { tone: "overdue", label: diff === -1 ? "Atrasado 1 dia" : `Atrasado ${-diff} dias` };
  if (diff === 0) return { tone: "today", label: "Hoje" };
  if (diff === 1) return { tone: "soon", label: "Amanhã" };
  if (diff < 7) return { tone: "soon", label: `Em ${diff} dias` };
  return { tone: "later", label: SHORT_DAY.format(new Date(iso)) };
}

export function lastContactLabel(iso: string | null, now = new Date()): string {
  if (!iso || Number.isNaN(Date.parse(iso))) return "Sem contato";
  const diff = -dayDiff(iso, now);
  if (diff <= 0) return "Hoje";
  if (diff === 1) return "Ontem";
  if (diff < 7) return `Há ${diff} dias`;
  if (diff < 30) return `Há ${Math.floor(diff / 7)} sem`;
  return `Há ${Math.floor(diff / 30)} mês${diff >= 60 ? "es" : ""}`;
}

const TONE_CLASS: Record<FollowUpTone, string> = {
  none: "border-dashed border-neutral-300 text-neutral-500 hover:border-neutral-500 hover:text-neutral-800",
  overdue: "border-red-200 bg-red-50 text-red-700 hover:border-red-400",
  today: "border-amber-200 bg-amber-50 text-amber-800 hover:border-amber-400",
  soon: "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400",
  later: "border-neutral-200 bg-white text-neutral-500 hover:border-neutral-400",
};

const MENU_CLASS = "z-[200] min-w-[13rem] rounded-xl border border-neutral-200 bg-white p-1.5 text-sm shadow-xl outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95";
const ITEM_CLASS = "flex min-h-10 cursor-pointer select-none items-center justify-between gap-6 rounded-lg px-2.5 text-neutral-800 outline-none data-[highlighted]:bg-neutral-100";

function chipClass(tone: FollowUpTone, size: "sm" | "md") {
  return `relative z-20 inline-flex shrink-0 items-center gap-1.5 rounded-full border font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 disabled:opacity-50 ${size === "md" ? "min-h-10 px-3.5 text-sm" : "min-h-7 px-2.5 text-[11px]"} ${TONE_CLASS[tone]}`;
}

export function FollowUpPicker({ value, label, disabled, onChange, size = "sm" }: {
  value: string | null;
  label: string;
  disabled?: boolean;
  onChange: (iso: string | null) => void;
  size?: "sm" | "md";
}) {
  const meta = followUpMeta(value);
  const now = new Date();
  return <DropdownMenu.Root>
    <DropdownMenu.Trigger asChild disabled={disabled}>
      <button type="button" data-no-drag aria-label={`${label}: ${value ? meta.label : "sem data"}`} title={value ? `Retomar contato · ${WEEKDAY.format(new Date(value))}` : "Agendar retomada de contato"} className={chipClass(meta.tone, size)}>
        {meta.tone === "none" ? <BellPlus className="h-3.5 w-3.5" aria-hidden /> : <BellRing className="h-3.5 w-3.5" aria-hidden />}
        {meta.label}
      </button>
    </DropdownMenu.Trigger>
    <DropdownMenu.Portal>
      <DropdownMenu.Content align="end" sideOffset={6} collisionPadding={12} data-no-drag className={MENU_CLASS}>
        <DropdownMenu.Label className="px-2.5 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">Retomar contato</DropdownMenu.Label>
        {FOLLOW_UP_SHORTCUTS.map((item) => {
          const iso = followUpAt(item.days, now);
          return <DropdownMenu.Item key={item.days} onSelect={() => onChange(iso)} className={ITEM_CLASS}>
            <span>{item.label}</span><span className="text-xs capitalize text-neutral-400">{WEEKDAY.format(new Date(iso))}</span>
          </DropdownMenu.Item>;
        })}
        <div className="px-2.5 py-1.5">
          <label className="flex items-center justify-between gap-3 text-neutral-800">
            <span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4 text-neutral-400" aria-hidden />Outra data</span>
            <input
              type="date"
              min={new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)}
              onKeyDown={(event) => event.stopPropagation()}
              onChange={(event) => {
                const [y, m, d] = event.currentTarget.value.split("-").map(Number);
                if (y && m && d) onChange(new Date(y, m - 1, d, FOLLOW_UP_HOUR).toISOString());
              }}
              className="h-8 rounded-md border border-neutral-300 px-2 text-xs text-neutral-700 outline-none focus:border-neutral-900"
            />
          </label>
        </div>
        {value && <>
          <DropdownMenu.Separator className="my-1 h-px bg-neutral-100" />
          <DropdownMenu.Item onSelect={() => onChange(null)} className={`${ITEM_CLASS} text-neutral-500`}><span className="inline-flex items-center gap-2"><BellOff className="h-4 w-4" aria-hidden />Remover lembrete</span></DropdownMenu.Item>
        </>}
        <p className="px-2.5 pb-1 pt-1.5 text-[11px] text-neutral-400">Você recebe um aviso no dia, às 9h.</p>
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  </DropdownMenu.Root>;
}

export function LastContactChip({ value, label, disabled, onLogContact, size = "sm" }: {
  value: string | null;
  label: string;
  disabled?: boolean;
  /** Registra contato feito agora e já agenda (ou limpa) a próxima retomada. */
  onLogContact: (nextIso: string | null) => void;
  size?: "sm" | "md";
}) {
  const now = new Date();
  const text = lastContactLabel(value, now);
  return <DropdownMenu.Root>
    <DropdownMenu.Trigger asChild disabled={disabled}>
      <button type="button" data-no-drag aria-label={`${label}: ${text}. Registrar contato`} title={value ? `Último contato · ${WEEKDAY.format(new Date(value))}` : "Nenhum contato registrado"} className={`relative z-20 inline-flex min-w-0 items-center gap-1.5 rounded-full font-medium text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 disabled:opacity-50 ${size === "md" ? "min-h-10 px-3 text-sm" : "-ml-1.5 min-h-7 px-1.5 text-[11px]"}`}>
        <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden />
        <span className="truncate">{text}</span>
      </button>
    </DropdownMenu.Trigger>
    <DropdownMenu.Portal>
      <DropdownMenu.Content align="start" sideOffset={6} collisionPadding={12} data-no-drag className={MENU_CLASS}>
        <DropdownMenu.Label className="px-2.5 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">Falei com o lead hoje</DropdownMenu.Label>
        {FOLLOW_UP_SHORTCUTS.slice(1, 4).map((item) => <DropdownMenu.Item key={item.days} onSelect={() => onLogContact(followUpAt(item.days, now))} className={ITEM_CLASS}>
          <span>Retomar {item.label.toLowerCase()}</span><span className="text-xs capitalize text-neutral-400">{WEEKDAY.format(new Date(followUpAt(item.days, now)))}</span>
        </DropdownMenu.Item>)}
        <DropdownMenu.Item onSelect={() => onLogContact(null)} className={`${ITEM_CLASS} text-neutral-500`}><span>Sem próxima data</span></DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  </DropdownMenu.Root>;
}
