---
tipo: projeto
criado: 2026-05-22
atualizado: 2026-12-21
tags:
  - project/linkedin
  - status/active
ai_summary: Hub do LinkedIn. Calendário de 44 posts, 3 por semana, de 21/12/2026 a 31/03/2027 em calendario.md do pacote. Histórico: a pauta de projeto integrado foi reconciliada como publicada em 30/09/2026; a próxima peça na ordem do quadro é instalações internacionais para casas de alto padrão.
status: active
projeto: linkedin
kpi_publicados: 9
kpi_meta_publicados_semanal: 3
kpi_engajamento_medio: 0
kpi_artigos_linkados: 0
kpi_atualizado_em: 2026-12-14
contextos_aplicados:
  - berkahn-brand
  - copy-sem-travessao
  - perfil-bruno
workflow: workflow-conteudo
prompts_relacionados:
  - linkedin-post
  - canva-briefing
bases_relacionadas:
  - calendario
  - kpis
subagents_uteis: []
---

# LinkedIn — Projeto

> Hub do projeto LinkedIn. Posts semanais de divulgação. Lê do blog (gera post + briefing imagem).

## Status atual

Pipeline centralizado no [[quadro-conteudo]]: 69 trilhas LinkedIn, sendo 47 das
pautas editoriais e 22 do acervo. O texto e os insumos visuais não são mais
copiados para Notion nem para novas pastas do vault. Bruno continua publicando
manualmente no LinkedIn; o chip de status é livre, mas somente URL e data comprovam a publicação real.

As quatro pastas em `40-content/linkedin/` são legado imutável. A pasta de ICMS
foi reconciliada no banco sem apagar os arquivos.

Em 14/12/2026 o quadro tem 9 posts com data de publicação registrada. Contagem anterior verificada em 2026-07-29 contra `main` — o `kpi_publicados: 1` anterior estava parado desde maio.

## Bloqueios ativos

- [ ] **Cadência abaixo da meta**: 3 posts arquivados vs 38 artigos do blog — só ~8% dos artigos viraram post
- [x] ~~**Rastreamento bidirecional inexiste**~~ — resolvido em 2026-08-06 pelo quadro de conteúdo. Não era caso de backfill de frontmatter: a pauta tem `post_id` como FK de verdade, então o vínculo post ↔ artigo é uma constraint, não uma convenção que alguém precisa lembrar de preencher. Os 22 cards de LinkedIn do acervo já nascem vinculados. Ver [[quadro-conteudo]]
- [ ] **Engajamento sem captura automática**: 12 meses lidos à mão no painel em 21/12/2026, em [[dados-desempenho-dez-2026]]

## Próximos 7 dias

> [!info] Calendário de 21/12/2026
> 3 posts por semana até 31/03/2027, um de marca, um de sistema e um de conta. Regra em [[2026-12-regra-de-conteudo]]. Datas em `40-content/linkedin/2026-12-a-2027-02/calendario.md`, que substitui as do handoff.
> Esta semana: 21/12 cronograma, 22/12 post de marca, 23/12 vídeo da laje seca.
> Em 21/12 a regra foi refeita com os dados do /admin (busca, leitura, 76 leads) e dos 47 posts do LinkedIn, em [[dados-desempenho-dez-2026]]. O alcance depende de comentário e compartilhamento dos sócios na primeira hora. 38 dos 44 textos estão prontos e verificados; faltam o 32 e cinco de marca que dependem de fato real.
> O painel do LinkedIn mostra 01, 02 e 04 publicados em 14, 16 e 18/12, os três que o handoff de 14/12 registra como agendados.

> [!info] Handoff de 14/12/2026
> Calendário até 28/02/2027, decisões pendentes e próximos passos em [[handoff-2026-12-14-conteudo-dez-fev]].
> Tem precedência sobre os itens mais antigos abaixo.
> Agendados pelo Bruno: 16/12 (litoral) e 18/12 (telhado, primeiro vídeo de gráfico). Carrossel de 21/12 aprovado. O post de 23/12 (revenda) espera a foto de casa pronta.
> Formato de gráfico e carrossel desde 23/12/2026: cada peça com ideia, imagem e composição próprias, em pé (1080x1350) na maioria, e uma identidade só. Regra em [[2026-12-regra-de-conteudo]]. O horizontal limpo de 14/12 ficou só no 03 e no 04. Motor em `40-content/linkedin/2026-12-a-2027-02/graficos/fontes/`.

> [!info] Handoff de sessão em 27/10/2026
> Contexto completo em [[handoff-2026-10-27-claude-code]]. Os três itens
> abaixo marcados @bruno são a única coisa que trava o lote dos sócios.

- [x] Pauta `777926d7` (fachada) confirmada publicada: texto final girou em
  três rodadas com o grupo MKT Berkahn (gancho por pergunta, parede em
  camadas em vez de "oca"), registrado em `linkedin_publicado_em`
- [x] Post de `f4d25753` (instalações hidráulicas e elétricas) publicado em 30/09/2026, conforme o card, conferido em 14/12
- [x] Conferidos em 25/10 os posts de `159d3128` (automação) e `0820e59d` (instalações internacionais): texto e capa já passam no `check-linkedin.mjs` e no `check-lote-linkedin.mjs`, sem precisar de nova calibragem
- [ ] @bruno Publicar `159d3128` e `0820e59d` e registrar URL/data reais #pendencia

- [x] Pauta `67715d77` (projeto integrado em Light Steel Frame) reconciliada no admin como publicada no LinkedIn em 30/09/2026, conforme confirmação do Bruno; URL individual não informada. O artigo vinculado já estava publicado com capa e introdução.
- [ ] Revisar para publicação manual a próxima peça da sequência, pauta `0820e59d` (instalações internacionais para casas de alto padrão); artigo e capa já estão publicados no blog, e copy e capa 4:5 estão no card.

- [x] Cinco solicitações dos sócios reconciliadas no quadro em 16/09: três cards novos e duas pautas existentes enriquecidas, todas com trilha LinkedIn e sem duplicação

- [x] Pauta `72133a0d` publicada em 12/09 e reconciliada no quadro em 16/09: status `publicado` e data real registrados; URL individual não coletada, com evidência na página pública da Construtora Berkahn
- [ ] @bruno Aprovar e publicar no LinkedIn a pauta `0197a729` sobre custo de Steel Frame versus alvenaria; copy, UTM e capa 1080×1350 estão no card #pendencia

- [x] Texto, prompt e briefing da pauta de casa LSF de 100 m² gravados no card
- [x] Imagem 4:5 gerada e validada em 1080×1350
- [x] Imagem 1080×1350 enviada ao Storage e vinculada ao card
- [x] Copy revisada em 12/08: 125 palavras, hook em situação real e CTA para checklist; aprendizado incorporado em [[linkedin-post]] v1.1
- [x] Aprovação editorial registrada no card
- [x] ~~@bruno Publicar manualmente no LinkedIn com a UTM entregue; depois registrar URL e data reais~~ — publicado em 12/09/2026; data registrada no card `72133a0d`, sem URL individual
- [x] Pauta `d29d7fee` (custos ocultos) aprovada em 18/08 com copy de 142 palavras e capa 1080×1350
- [x] 20 posts escritos em 05 e 06/09 pelos lotes, todos com exit 0 no `check-linkedin.mjs` e o conjunto aprovado no `check-lote-linkedin.mjs`. Aguardam capa; ver [[2026-09-lote-20-fronteiras]]
- [ ] @bruno Publicar o post de custos ocultos e registrar URL e data reais no card `d29d7fee` #pendencia
- [x] Pauta `0fbdbc5d` (quanto custa o projeto) aprovada em 25/08 com copy de 115 palavras e capa 1080×1350
- [ ] @bruno Publicar o post de quanto custa o projeto e registrar URL e data reais no card `0fbdbc5d` #pendencia
- [x] Pauta `9c51c605` (terreno em declive) aprovada em 27/08 com copy de 157 palavras e capa 1080×1350, a primeira escrita sob a v1.2
- [x] Copy de `9c51c605` reescrita em 03/09 após revisão do segundo leitor e aprovada nos dois lados, com 166 palavras e abertura em pergunta. Aprendizado em [[linkedin-post]] v1.3
- [x] Copy de `0197a729` aprovada em 16/09 após três versões; continuidade causal e CTA ligado à decisão do corpo viraram [[linkedin-post]] v1.4 e gate do fluxo
- [x] ~~Publicar o post de terreno em declive~~ — publicado pelo Bruno em 02/09. Data registrada no card `9c51c605`; a URL do post ele optou por não coletar, e o CLI deixou de exigi-la

- [ ] Começar o backlog de distribuição: 22 posts derivam de artigos **já publicados** e não exigem escrever artigo nenhum

> [!note] Imagem sem texto: decisão tomada em 2026-08-25
> As capas de `d29d7fee` (18/08) e `0fbdbc5d` (25/08) são fotos do Blog
> recortadas para 4:5, sem tipografia sobreposta, contrariando o padrão de
> [[linkedin-post]]. Duas seguidas deixam de ser acaso, então levei a escolha ao
> Bruno: recalibrar o prompt locked ou seguir caso a caso.
>
> **Decisão dele em 25/08: o prompt calibrado fica como está** e cada exceção
> continua registrada no `imagem-briefing` do próprio card. O critério em uso é
> que foto própria de obra real que sustente o argumento do post dispensa
> tipografia; pauta sem foto assim volta ao padrão com texto.
>
> **Retomada em 27/08, como este callout previa.** A exceção virou regra na
> terceira pauta seguida, e o Bruno autorizou recalibrar. A fotografia
> documental sem props encenados passou a ser o padrão escrito em
> [[linkedin-post]] v1.2, com uma foto servindo os dois canais em 1200x800 e
> 1080x1350. A peça com texto continua permitida e deixou de ser o default.
> Delta em [[prompts-calibrados]].

## Backlog planejado (2026-07-29)

44 briefings até dezembro em [[2026-08-calendario-editorial]], em duas fontes:

- **22 derivados** das pautas Core da semana, um por semana
- **22 do acervo**: artigos já no ar que nunca viraram post. Hoje só 3 dos 38 têm post correspondente

Cada post recebe `artigo_slug` no frontmatter, fechando o rastreamento bidirecional que hoje não existe. O texto final sai de `/linkedin`; o calendário entrega ângulo, dado-âncora e artigo de origem, não o post pronto.

## KPIs (snapshot)

| Métrica | Atual | Meta | Δ |
|---------|-------|------|---|
| Posts arquivados (total) | 1 | 1 (semana) | 0 |
| Artigos com post LinkedIn | 0 | 35 (retroativo) | -35 |
| Engajamento médio | n/d | a definir | — |

## Contexto aplicado

- [[berkahn-brand]] — voz, ICP, gancho profissional
- [[copy-sem-travessao]] — regra de copy aplicada
- [[perfil-bruno]] — perfil pessoal Bruno (publicação manual)

## Workflow & prompts

- Workflow: [[workflow-conteudo]] — LinkedIn como sub-pipeline após blog
- Prompts (LOCKED): [[linkedin-post]] · [[canva-briefing]]
- Outputs novos em: blocos da pauta no `/admin/conteudo`; `40-content/linkedin/` é legado congelado e não recebe novas pastas

## Bases relacionadas

- [[calendario.base]] — pipeline + próximos 30 dias (inclui LinkedIn)
- [[kpis.base]] — agrega `kpi_*` (criada em Sprint 3)

## Subagents úteis

- (nenhum específico — outputs são markdown + briefing texto)

## Materiais de apoio

- [[indices-materiais-marketing]] — peças visuais finalizadas de LinkedIn no banco de imagens
- [[indices-capas-blog]] — capas que podem ser reutilizadas

## Histórico recente

- 2026-05-22: hub criado
- 2026-04-13: primeiro post arquivado (Medstar — Gestão de Obra)
