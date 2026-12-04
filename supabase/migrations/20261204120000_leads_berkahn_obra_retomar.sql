-- LEADS: estágio "Berkahn Obra" e push de retomada de contato (feedback do admin, 04/12).
--
-- O que muda:
-- 1. leads_status_check ganha 'berkahn_obra', depois de 'convertido' (que passa a
--    ser exibido como "Berkahn Projetos" — só rótulo, ver LeadsQueue.tsx).
--    'berkahn_obra' encerra o funil como 'convertido': conta como qualificado e
--    convertido (convertido_em), e limpa a próxima ação.
-- 2. update_lead_status() e register_lead_attendance() passam a tratar 'berkahn_obra'
--    como estado encerrado.
-- 3. enqueue_overdue_lead_pushes() troca o texto genérico "Próxima ação vencida"
--    por "Hoje é dia de retomar contato" e ignora 'berkahn_obra'. O payload continua
--    sem nome/contato do lead (constraint lead_notification_payload_no_contact, 028).
--
-- Como reverter: recriar as três funções a partir de 20261111140000 /
-- 20260929141528 / 028 e restaurar o CHECK sem 'berkahn_obra' (exige mover antes
-- os leads que estiverem nesse estado).
-- ============================================
BEGIN;

ALTER TABLE public.leads DROP CONSTRAINT IF EXISTS leads_status_check;
ALTER TABLE public.leads ADD CONSTRAINT leads_status_check CHECK (
  status IN (
    'novo', 'em_contato', 'qualificado', 'proposta_enviada',
    'proposta_execucao', 'on_hold_projeto', 'convertido', 'berkahn_obra', 'desqualificado'
  )
);

CREATE OR REPLACE FUNCTION public.update_lead_status(p_id UUID, p_status TEXT, p_motivo TEXT DEFAULT NULL)
RETURNS public.leads LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE v_anterior TEXT; v_lead public.leads%ROWTYPE;
BEGIN
  IF NOT public.is_berkahn_admin() THEN RAISE EXCEPTION 'Não autorizado'; END IF;
  IF p_status IS NULL OR p_status NOT IN (
    'novo', 'em_contato', 'qualificado', 'proposta_enviada',
    'proposta_execucao', 'on_hold_projeto', 'convertido', 'berkahn_obra', 'desqualificado'
  ) THEN
    RAISE EXCEPTION 'Status inválido';
  END IF;
  IF p_status = 'desqualificado' AND NULLIF(btrim(COALESCE(p_motivo, '')), '') IS NULL THEN
    RAISE EXCEPTION 'Motivo da desqualificação é obrigatório';
  END IF;
  SELECT status INTO v_anterior FROM public.leads WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Lead não encontrado'; END IF;
  UPDATE public.leads SET
    status = p_status,
    motivo_desqualificacao = CASE WHEN p_status = 'desqualificado' THEN btrim(p_motivo) ELSE NULL END,
    desqualificado_em = CASE WHEN p_status = 'desqualificado' THEN COALESCE(desqualificado_em, NOW()) ELSE NULL END,
    qualificado_em = CASE WHEN p_status IN ('qualificado', 'proposta_enviada', 'proposta_execucao', 'on_hold_projeto', 'convertido', 'berkahn_obra') THEN COALESCE(qualificado_em, NOW()) ELSE qualificado_em END,
    qualificado_por = CASE WHEN p_status IN ('qualificado', 'proposta_enviada', 'proposta_execucao', 'on_hold_projeto', 'convertido', 'berkahn_obra') THEN COALESCE(qualificado_por, auth.uid()) ELSE qualificado_por END,
    convertido_em = CASE WHEN p_status IN ('convertido', 'berkahn_obra') THEN COALESCE(convertido_em, NOW()) ELSE convertido_em END,
    proxima_acao_em = CASE WHEN p_status IN ('convertido', 'berkahn_obra', 'desqualificado') THEN NULL ELSE proxima_acao_em END,
    visualizado_em = COALESCE(visualizado_em, NOW())
  WHERE id = p_id RETURNING * INTO v_lead;
  INSERT INTO public.activity_logs(user_id, user_name, action, entity_type, entity_id, entity_name, details)
  VALUES (auth.uid(), COALESCE(auth.jwt()->>'email', 'Admin'), 'Status do lead alterado', 'lead', p_id,
    'Lead ' || left(p_id::TEXT, 8), jsonb_strip_nulls(jsonb_build_object(
      'tipo', 'status', 'status_anterior', v_anterior, 'status_novo', p_status,
      'motivo_desqualificacao', NULLIF(btrim(COALESCE(p_motivo, '')), ''))));
  RETURN v_lead;
END;
$$;

-- Igual a 20260929141528, só com 'berkahn_obra' entre os estados encerrados.
CREATE OR REPLACE FUNCTION public.register_lead_attendance(
  p_id UUID, p_nota TEXT, p_status TEXT, p_proxima_acao_em TIMESTAMPTZ, p_motivo TEXT DEFAULT NULL
)
RETURNS public.leads LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE v_lead public.leads%ROWTYPE; v_anterior TEXT;
BEGIN
  IF NOT public.is_berkahn_admin() THEN RAISE EXCEPTION 'Não autorizado'; END IF;
  IF NULLIF(btrim(COALESCE(p_nota, '')), '') IS NULL OR length(p_nota) > 10000 THEN
    RAISE EXCEPTION 'Descreva o atendimento em até 10000 caracteres';
  END IF;
  SELECT * INTO v_lead FROM public.leads WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Lead não encontrado'; END IF;
  IF v_lead.anonimizado_em IS NOT NULL THEN RAISE EXCEPTION 'Lead anonimizado não pode receber atendimento'; END IF;
  v_anterior := v_lead.status;
  IF p_status IS NOT NULL AND p_status IS DISTINCT FROM v_lead.status THEN
    SELECT * INTO v_lead FROM public.update_lead_status(p_id, p_status, p_motivo);
  END IF;
  UPDATE public.leads SET ultimo_contato_em = NOW(), visualizado_em = COALESCE(visualizado_em, NOW()),
    proxima_acao_em = CASE WHEN status IN ('convertido', 'berkahn_obra', 'desqualificado') THEN NULL ELSE p_proxima_acao_em END
  WHERE id = p_id RETURNING * INTO v_lead;
  INSERT INTO public.activity_logs(user_id, user_name, action, entity_type, entity_id, entity_name, details)
  VALUES (auth.uid(), COALESCE(auth.jwt()->>'email', 'Admin'), 'Atendimento do lead registrado', 'lead', p_id,
    'Lead ' || left(p_id::TEXT, 8), jsonb_build_object('tipo', 'atendimento', 'nota', btrim(p_nota),
      'status_anterior', v_anterior, 'status_novo', v_lead.status, 'proxima_acao_em', v_lead.proxima_acao_em));
  RETURN v_lead;
END;
$$;

CREATE OR REPLACE FUNCTION public.enqueue_overdue_lead_pushes()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INTEGER;
BEGIN
  INSERT INTO lead_notification_outbox (tipo, lead_id, dedupe_key, payload)
  SELECT
    'proxima_acao_vencida',
    l.id,
    'proxima_acao_vencida:' || l.id::TEXT || ':' || CURRENT_DATE::TEXT,
    jsonb_build_object(
      'title', 'Hoje é dia de retomar contato',
      'body', 'Um lead agendado está esperando seu retorno.',
      'url', '/admin/leads?vencida=1&view=kanban',
      'tag', 'lead-retomar-' || left(l.id::TEXT, 8)
    )
  FROM leads l
  WHERE l.proxima_acao_em < NOW()
    AND l.arquivado_em IS NULL
    AND l.anonimizado_em IS NULL
    AND l.status NOT IN ('convertido', 'berkahn_obra', 'desqualificado')
  ON CONFLICT (dedupe_key) DO NOTHING;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.enqueue_overdue_lead_pushes() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.enqueue_overdue_lead_pushes() TO service_role;

COMMIT;
