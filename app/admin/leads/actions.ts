"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { getAdminSession } from "@/lib/supabase/sessao";
import type { AnalyticsLead, LeadChannel, LeadPriority, LeadSegment, LeadStatus } from "@/types/analytics";
import { normalizeLeadPhone } from "@/lib/contact";

export interface LeadActionResult {
  ok: boolean;
  error?: string;
  id?: string;
  url?: string;
  upload?: { path: string; token: string };
  duplicates?: Array<{ id: string; nome: string; email: string | null; telefone: string | null }>;
}

export interface PushSubscriptionInput {
  endpoint: string;
  p256dh: string;
  auth: string;
  deviceLabel: string;
  userAgent?: string;
}

const LEAD_FILE_MAX_BYTES = 6 * 1024 * 1024;
const LEAD_FILE_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

async function requireCommercialAdmin() {
  const session = await getAdminSession();
  if (!session || !["owner", "comercial"].includes(session.membership.role)) return null;
  return session;
}

async function requireOwnerAdmin() {
  const session = await getAdminSession();
  if (!session || session.membership.role !== "owner") return null;
  return session;
}

export type LeadPreviewDetails = Pick<
  AnalyticsLead,
  "id" | "criado_em" | "canal" | "segmento" | "tipo_projeto" |
  "mensagem" | "pagina_origem" | "cta_location" | "empresa" | "cargo"
>;

export async function getLeadPreview(id: string): Promise<
  { status: "ok"; data: LeadPreviewDetails } |
  { status: "unavailable"; reason: string }
> {
  if (!await requireCommercialAdmin()) {
    return { status: "unavailable", reason: "Você não tem acesso a este lead." };
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return { status: "unavailable", reason: "Lead inválido." };
  }
  const supabase = await createClient();
  const { data, error } = await supabase.from("leads")
    .select("id,criado_em,canal,segmento,tipo_projeto,mensagem,pagina_origem,cta_location,empresa,cargo")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) {
    return { status: "unavailable", reason: "Não foi possível carregar o contexto deste lead." };
  }
  return { status: "ok", data: data as LeadPreviewDetails };
}

// A migration 032 cria as RPCs de LGPD; até ela ser aplicada o PostgREST
// responde PGRST202 (ou 42883 do Postgres). Traduz para algo acionável em vez
// de expor "Could not find the function" na tela.
function lgpdRpcError(error: { code?: string; message: string }): string {
  if (error.code === "PGRST202" || error.code === "42883" || /does not exist|could not find the function/i.test(error.message)) {
    return "Recurso indisponível: a migration 032 (LGPD) ainda não foi aplicada no banco.";
  }
  return error.message;
}

function safeStorageName(value: string): string {
  const clean = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(-100);
  return clean || "arquivo";
}

export interface ManualLeadInput {
  nome: string;
  email?: string;
  telefone?: string;
  segmento: LeadSegment;
  canal: Exclude<LeadChannel, "form">;
  mensagem?: string;
  tipoProjeto?: string;
  empresa?: string;
  cargo?: string;
  proximaAcaoEm?: string;
  paginaOrigem?: string;
  ctaLocation?: string;
}

function revalidateLead(id?: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/leads");
  revalidatePath("/admin/analytics");
  if (id) revalidatePath(`/admin/leads/${id}`);
}

export async function findLeadDuplicates(
  email?: string,
  telefone?: string
): Promise<LeadActionResult> {
  const normalizedEmail = email?.trim().toLowerCase();
  const normalizedPhone = normalizeLeadPhone(telefone);
  if (!normalizedEmail && !normalizedPhone) return { ok: true, duplicates: [] };

  const supabase = await createClient();
  const [emailResult, phoneResult] = await Promise.all([
    normalizedEmail
      ? supabase.from("leads").select("id,nome,email,telefone").ilike("email", normalizedEmail.replace(/[\\%_]/g, "\\$&")).is("anonimizado_em", null).limit(5)
      : Promise.resolve({ data: [], error: null }),
    normalizedPhone
      ? supabase.from("leads").select("id,nome,email,telefone").eq("telefone_normalizado", normalizedPhone).is("anonimizado_em", null).limit(5)
      : Promise.resolve({ data: [], error: null }),
  ]);
  const error = emailResult.error || phoneResult.error;
  if (error) return { ok: false, error: error.message };
  const unique = new Map([...emailResult.data, ...phoneResult.data].map((lead) => [lead.id, lead]));
  return { ok: true, duplicates: [...unique.values()] };
}

export async function createManualLead(input: ManualLeadInput): Promise<LeadActionResult> {
  if (!input.nome.trim()) return { ok: false, error: "Nome é obrigatório." };
  if (!input.email?.trim() && !input.telefone?.replace(/\D/g, "")) {
    return { ok: false, error: "Informe telefone ou email." };
  }
  const paginaOrigem = input.paginaOrigem?.trim() || "";
  if (paginaOrigem && !/^\/[a-z0-9/_-]*$/i.test(paginaOrigem)) {
    return { ok: false, error: "Informe apenas o caminho da página, começando com /." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_manual_lead", {
    p_nome: input.nome.trim(),
    p_email: input.email?.trim() || "",
    p_telefone: input.telefone?.trim() || "",
    p_segmento: input.segmento,
    p_mensagem: input.mensagem?.trim() || "",
    p_canal: input.canal,
    p_tipo_projeto: input.tipoProjeto?.trim() || "",
    p_empresa: input.empresa?.trim() || "",
    p_cargo: input.cargo?.trim() || "",
    p_pagina_origem: paginaOrigem.slice(0, 500),
    p_cta_location: input.ctaLocation?.trim().slice(0, 160) || "cadastro_manual",
    p_proxima_acao_em: input.proximaAcaoEm || null,
  });
  if (error || !data) return { ok: false, error: error?.message || "Não foi possível criar o lead." };
  revalidateLead(String(data));
  return { ok: true, id: String(data) };
}

export async function updateLeadStatus(
  id: string,
  status: LeadStatus,
  motivo?: string
): Promise<LeadActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_lead_status", {
    p_id: id,
    p_status: status,
    p_motivo: motivo?.trim() || null,
  });
  if (error) return { ok: false, error: error.message };
  revalidateLead(id);
  return { ok: true };
}

export async function registerLeadActivity(
  id: string,
  tipo: "nota" | "contato",
  nota: string,
  proximaAcaoEm?: string
): Promise<LeadActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("register_lead_activity", {
    p_id: id,
    p_tipo: tipo,
    p_nota: nota.trim(),
    p_proxima_acao_em: proximaAcaoEm || null,
  });
  if (error) return { ok: false, error: error.message };
  revalidateLead(id);
  return { ok: true };
}

export interface LeadContactInput {
  nome: string;
  email: string;
  telefone: string;
  segmento: LeadSegment;
  tipoProjeto: string;
  empresa: string;
  cargo: string;
}

export async function updateLeadContact(id: string, input: LeadContactInput): Promise<LeadActionResult> {
  if (!input.nome.trim()) return { ok: false, error: "Nome é obrigatório." };
  if (!input.email.trim() && !input.telefone.trim()) return { ok: false, error: "Informe telefone ou email." };
  if (input.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) return { ok: false, error: "Email inválido." };
  const phone = normalizeLeadPhone(input.telefone);
  if (phone && (phone.length < 10 || phone.length > 15)) return { ok: false, error: "Telefone inválido." };
  const admin = await requireCommercialAdmin();
  if (!admin) return { ok: false, error: "Não autorizado." };
  const { error } = await admin.supabase.rpc("update_lead_contact", {
    p_id: id, p_nome: input.nome.trim(), p_email: input.email.trim().toLowerCase(),
    p_telefone: input.telefone.trim(), p_segmento: input.segmento,
    p_tipo_projeto: input.tipoProjeto.trim(), p_empresa: input.empresa.trim(), p_cargo: input.cargo.trim(),
  });
  if (error) return { ok: false, error: error.message };
  revalidateLead(id);
  return { ok: true };
}

export async function registerLeadAttendance(id: string, input: { nota: string; status: LeadStatus; proximaAcaoEm?: string; motivo?: string }): Promise<LeadActionResult> {
  if (!input.nota.trim()) return { ok: false, error: "Registre o resultado do atendimento." };
  const admin = await requireCommercialAdmin();
  if (!admin) return { ok: false, error: "Não autorizado." };
  const terminal = input.status === "convertido" || input.status === "berkahn_obra" || input.status === "desqualificado";
  const { error } = await admin.supabase.rpc("register_lead_attendance", {
    p_id: id, p_nota: input.nota.trim(), p_status: input.status,
    p_proxima_acao_em: terminal ? null : input.proximaAcaoEm || null,
    p_motivo: input.motivo?.trim() || null,
  });
  if (error) return { ok: false, error: error.message };
  revalidateLead(id);
  return { ok: true };
}

export interface LeadActivityRow {
  id: string;
  action: string;
  details: Record<string, unknown> | null;
  created_at: string;
  user_name: string | null;
}

export async function loadLeadActivities(id: string, cursor?: { createdAt: string; id: string }): Promise<{ ok: boolean; error?: string; activities: LeadActivityRow[]; hasMore: boolean }> {
  const admin = await requireCommercialAdmin();
  if (!admin) return { ok: false, error: "Não autorizado.", activities: [], hasMore: false };
  let query = admin.supabase.from("activity_logs").select("id,action,details,created_at,user_name")
    .eq("entity_type", "lead").eq("entity_id", id)
    .order("created_at", { ascending: false }).order("id", { ascending: false }).limit(26);
  if (cursor) {
    if (!/^[0-9a-f-]{36}$/i.test(cursor.id) || !Number.isFinite(Date.parse(cursor.createdAt))) return { ok: false, error: "Cursor inválido.", activities: [], hasMore: false };
    query = query.or(`created_at.lt.${cursor.createdAt},and(created_at.eq.${cursor.createdAt},id.lt.${cursor.id})`);
  }
  const { data, error } = await query;
  return error ? { ok: false, error: "Não foi possível carregar o histórico.", activities: [], hasMore: false }
    : { ok: true, activities: (data || []).slice(0, 25) as unknown as LeadActivityRow[], hasMore: (data?.length || 0) > 25 };
}

export async function setLeadNextAction(id: string, date?: string): Promise<LeadActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_lead_next_action", {
    p_id: id,
    p_proxima_acao_em: date || null,
  });
  if (error) return { ok: false, error: error.message };
  revalidateLead(id);
  return { ok: true };
}

export async function markLeadViewed(id: string): Promise<LeadActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("mark_lead_viewed", { p_id: id });
  if (error) return { ok: false, error: error.message };
  revalidateLead(id);
  return { ok: true };
}

export async function setLeadArchived(id: string, archived: boolean): Promise<LeadActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_lead_archived", { p_id: id, p_arquivado: archived });
  if (error) return { ok: false, error: error.message };
  revalidateLead(id);
  return { ok: true };
}

export async function updateLeadOperations(
  id: string,
  input: { responsavelId?: string; prioridade: LeadPriority; resumoStatus: string }
): Promise<LeadActionResult> {
  if (input.resumoStatus.trim().length > 500) {
    return { ok: false, error: "O último status deve ter até 500 caracteres." };
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_lead_operations", {
    p_id: id,
    p_responsavel_id: input.responsavelId || null,
    p_prioridade: input.prioridade,
    p_resumo_status: input.resumoStatus.trim(),
  });
  if (error) return { ok: false, error: error.message };
  revalidateLead(id);
  return { ok: true };
}

export async function setLeadTags(id: string, tags: string[]): Promise<LeadActionResult> {
  const clean = Array.from(new Set(tags.map((tag) => tag.trim().toLowerCase()).filter(Boolean)));
  if (clean.length > 10) return { ok: false, error: "Máximo de 10 tags por lead." };
  if (clean.some((tag) => tag.length > 30)) return { ok: false, error: "Cada tag deve ter até 30 caracteres." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_lead_tags" as never, { p_id: id, p_tags: clean } as never);
  if (error) return { ok: false, error: error.message };
  revalidateLead(id);
  return { ok: true };
}

export async function saveAdminPushSubscription(input: PushSubscriptionInput): Promise<LeadActionResult> {
  const admin = await requireCommercialAdmin();
  if (!admin) return { ok: false, error: "Não autorizado." };
  let endpoint: URL;
  try {
    endpoint = new URL(input.endpoint);
  } catch {
    return { ok: false, error: "Assinatura de notificação inválida." };
  }
  if (endpoint.protocol !== "https:" || input.p256dh.length < 20 || input.auth.length < 8) {
    return { ok: false, error: "Assinatura de notificação inválida." };
  }

  const now = new Date().toISOString();
  const { data, error } = await admin.supabase
    .from("admin_push_subscriptions")
    .upsert({
      user_id: admin.user.id,
      endpoint: endpoint.toString(),
      p256dh: input.p256dh,
      auth_key: input.auth,
      device_label: input.deviceLabel.trim().slice(0, 80) || "Dispositivo",
      user_agent: input.userAgent?.slice(0, 500) || null,
      ativo: true,
      ultimo_uso_em: now,
      atualizado_em: now,
    }, { onConflict: "endpoint" })
    .select("id")
    .single();
  if (error || !data) return { ok: false, error: error?.message || "Não foi possível ativar as notificações." };
  revalidatePath("/admin/configuracoes");
  return { ok: true, id: data.id };
}

export async function deactivateAdminPushSubscription(endpoint: string): Promise<LeadActionResult> {
  const admin = await requireCommercialAdmin();
  if (!admin) return { ok: false, error: "Não autorizado." };
  const { error } = await admin.supabase
    .from("admin_push_subscriptions")
    .update({ ativo: false, atualizado_em: new Date().toISOString() })
    .eq("user_id", admin.user.id)
    .eq("endpoint", endpoint);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/configuracoes");
  return { ok: true };
}

export async function getCurrentAdminPushState(endpoint: string): Promise<{ ok: boolean; active?: boolean; deviceId?: string; error?: string }> {
  const admin = await requireCommercialAdmin();
  if (!admin) return { ok: false, error: "Não autorizado." };
  const { data, error } = await admin.supabase.from("admin_push_subscriptions")
    .select("id,ativo").eq("user_id", admin.user.id).eq("endpoint", endpoint).maybeSingle();
  if (error) return { ok: false, error: "Não foi possível consultar este dispositivo." };
  return { ok: true, active: data?.ativo === true, deviceId: data?.id };
}

export async function revokeAdminPushDevice(id: string): Promise<LeadActionResult> {
  const admin = await requireCommercialAdmin();
  if (!admin) return { ok: false, error: "Não autorizado." };
  const { error } = await admin.supabase
    .from("admin_push_subscriptions")
    .update({ ativo: false, atualizado_em: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", admin.user.id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/configuracoes");
  return { ok: true };
}

export async function createLeadExternalArtifact(
  leadId: string,
  tipo: "drive_folder" | "external_link",
  nome: string,
  rawUrl: string
): Promise<LeadActionResult> {
  const cleanName = nome.trim();
  if (!cleanName) return { ok: false, error: "Dê um nome ao vínculo." };
  let url: URL;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    return { ok: false, error: "Informe uma URL válida." };
  }
  if (url.protocol !== "https:") return { ok: false, error: "Use uma URL HTTPS." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_lead_external_artifact", {
    p_lead_id: leadId,
    p_tipo: tipo,
    p_nome: cleanName,
    p_url: url.toString(),
  });
  if (error || !data) return { ok: false, error: error?.message || "Não foi possível vincular." };
  revalidateLead(leadId);
  return { ok: true, id: String(data) };
}

export async function prepareLeadUpload(
  leadId: string,
  file: { name: string; type: string; size: number }
): Promise<LeadActionResult> {
  const admin = await requireCommercialAdmin();
  if (!admin) return { ok: false, error: "Não autorizado." };
  if (!LEAD_FILE_TYPES.has(file.type)) return { ok: false, error: "Formato de arquivo não permitido." };
  if (!Number.isFinite(file.size) || file.size <= 0 || file.size > LEAD_FILE_MAX_BYTES) {
    return { ok: false, error: "O upload direto aceita arquivos de até 6 MB. Para arquivos maiores, use o Drive." };
  }

  const artifactId = randomUUID();
  const path = `${leadId}/${artifactId}-${safeStorageName(file.name)}`;
  const { error: insertError } = await admin.supabase.from("lead_artifacts").insert({
    id: artifactId,
    lead_id: leadId,
    tipo: "upload",
    estado: "pending",
    nome: file.name.trim().slice(0, 180),
    storage_bucket: "lead-files",
    storage_path: path,
    mime_type: file.type,
    size_bytes: file.size,
    criado_por: admin.user.id,
  });
  if (insertError) return { ok: false, error: insertError.message };

  const service = createServiceClient();
  const { data, error } = await service.storage.from("lead-files").createSignedUploadUrl(path);
  if (error || !data) {
    await admin.supabase.from("lead_artifacts").delete().eq("id", artifactId);
    return { ok: false, error: error?.message || "Não foi possível preparar o upload." };
  }
  return { ok: true, id: artifactId, upload: { path, token: data.token } };
}

export async function finalizeLeadUpload(id: string): Promise<LeadActionResult> {
  const admin = await requireCommercialAdmin();
  if (!admin) return { ok: false, error: "Não autorizado." };
  const { data: artifact, error } = await admin.supabase
    .from("lead_artifacts")
    .select("id,lead_id,storage_path,estado,mime_type,size_bytes")
    .eq("id", id)
    .single();
  if (error || !artifact?.storage_path) return { ok: false, error: error?.message || "Arquivo não encontrado." };
  if (artifact.estado === "ready") return { ok: true };

  const fileName = artifact.storage_path.split("/").pop() || "";
  const service = createServiceClient();
  const { data: objects, error: listError } = await service.storage
    .from("lead-files")
    .list(artifact.lead_id, { search: fileName, limit: 1 });
  if (listError || !objects?.some((object) => object.name === fileName)) {
    return { ok: false, error: listError?.message || "O upload não foi confirmado no Storage." };
  }
  const stored = objects.find((object) => object.name === fileName);
  if (!stored?.metadata || Number(stored.metadata.size) !== artifact.size_bytes || stored.metadata.mimetype !== artifact.mime_type) {
    return { ok: false, error: "O arquivo recebido difere do upload preparado. Envie novamente." };
  }

  const { error: updateError } = await admin.supabase
    .from("lead_artifacts")
    .update({ estado: "ready", atualizado_em: new Date().toISOString() })
    .eq("id", id);
  if (updateError) return { ok: false, error: updateError.message };
  await admin.supabase.from("activity_logs").insert({
    user_id: admin.user.id,
    user_name: admin.user.email || "Admin",
    action: "Arquivo enviado ao lead",
    entity_type: "lead",
    entity_id: artifact.lead_id,
    entity_name: `Lead ${artifact.lead_id.slice(0, 8)}`,
    details: { artifact_id: id, tipo: "upload" },
  });
  revalidateLead(artifact.lead_id);
  return { ok: true };
}

export async function cancelLeadUpload(id: string): Promise<LeadActionResult> {
  const admin = await requireCommercialAdmin();
  if (!admin) return { ok: false, error: "Não autorizado." };
  const { data, error } = await admin.supabase.rpc("delete_lead_artifact", {
    p_id: id,
    p_pending_only: true,
  });
  if (error) return { ok: false, error: error.message };
  await removeQueuedArtifactObject(data?.[0]);
  return { ok: true };
}

export async function getLeadArtifactUrl(id: string): Promise<LeadActionResult> {
  const admin = await requireCommercialAdmin();
  if (!admin) return { ok: false, error: "Não autorizado." };
  const { data: artifact, error } = await admin.supabase
    .from("lead_artifacts")
    .select("external_url,storage_path,estado")
    .eq("id", id)
    .single();
  if (error || !artifact) return { ok: false, error: error?.message || "Arquivo não encontrado." };
  if (artifact.external_url) return { ok: true, url: artifact.external_url };
  if (!artifact.storage_path || artifact.estado !== "ready") return { ok: false, error: "Upload ainda não concluído." };
  const { data, error: signedError } = await createServiceClient()
    .storage.from("lead-files").createSignedUrl(artifact.storage_path, 5 * 60);
  if (signedError || !data) return { ok: false, error: signedError?.message || "Não foi possível abrir o arquivo." };
  return { ok: true, url: data.signedUrl };
}

export async function deleteLeadArtifact(id: string): Promise<LeadActionResult> {
  const admin = await requireCommercialAdmin();
  if (!admin) return { ok: false, error: "Não autorizado." };
  const { data, error } = await admin.supabase.rpc("delete_lead_artifact", {
    p_id: id,
    p_pending_only: false,
  });
  if (error || !data?.[0]) return { ok: false, error: error?.message || "Arquivo não encontrado." };
  await removeQueuedArtifactObject(data[0]);
  revalidateLead(data[0].lead_id);
  return { ok: true };
}

async function removeQueuedArtifactObject(
  artifact?: { lead_id: string; bucket: string | null; path: string | null }
): Promise<void> {
  if (!artifact?.bucket || !artifact.path) return;
  const service = createServiceClient();
  const { error } = await service.storage.from(artifact.bucket).remove([artifact.path]);
  if (error) {
    console.error("lead artifact cleanup queued:", error.message);
    return;
  }
  const { error: queueError } = await service
    .from("lead_storage_cleanup")
    .delete()
    .eq("bucket", artifact.bucket)
    .eq("path", artifact.path);
  if (queueError) console.error("lead artifact cleanup dequeue:", queueError.message);
}

export async function setLeadRetentionException(
  id: string,
  ativo: boolean,
  motivo?: string
): Promise<LeadActionResult> {
  // A RPC já exige owner; checar aqui evita a ida ao banco e dá erro legível.
  if (!(await requireOwnerAdmin())) return { ok: false, error: "Somente owner pode alterar a retenção legal." };
  const cleanMotivo = motivo?.trim() || "";
  if (ativo && !cleanMotivo) return { ok: false, error: "Informe o motivo da retenção legal." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_lead_retention_exception", {
    p_id: id,
    p_ativo: ativo,
    p_motivo: cleanMotivo || null,
  });
  if (error) return { ok: false, error: lgpdRpcError(error) };
  revalidateLead(id);
  return { ok: true };
}

export async function anonymizeLeadOnRequest(id: string, motivo: string): Promise<LeadActionResult> {
  if (!(await requireOwnerAdmin())) return { ok: false, error: "Somente owner pode eliminar dados de um lead." };
  const cleanMotivo = motivo.trim();
  if (!cleanMotivo) return { ok: false, error: "Informe o motivo do pedido do titular." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("anonymize_lead_on_request", { p_id: id, p_motivo: cleanMotivo });
  if (error) return { ok: false, error: lgpdRpcError(error) };
  revalidateLead(id);
  return { ok: true };
}
