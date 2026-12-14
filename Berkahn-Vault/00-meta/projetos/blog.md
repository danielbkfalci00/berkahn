---
tipo: projeto
criado: 2026-05-22
atualizado: 2026-12-14
tags:
  - project/blog
  - status/active
ai_summary: Hub do Blog. 71 posts publicados (Supabase, 14/12/2026). Cinco solicitações editoriais dos sócios foram reconciliadas no quadro em 16/09: três pautas novas e duas incorporadas a cards existentes, sem duplicação.
status: active
projeto: blog
kpi_publicados: 71
kpi_drafts_aguardando_capa: 0
kpi_meta_publicados_semanal: 1
kpi_indexados_google: 33
kpi_meta_indexacao_total: 40
kpi_posts_carcaca: 0
kpi_posts_sem_meta: 0
kpi_posts_sem_answer_summary: 0
kpi_ga4_users_mes: 511
kpi_ga4_sessions_mes: 730
kpi_ga4_pageviews_mes: 1141
kpi_gsc_clicks_mes: 1261
kpi_gsc_impressions_mes: 49248
kpi_health_score_mes: 66
kpi_atualizado_em: 2026-10-20
contextos_aplicados:
  - berkahn-brand
  - seo-aeo-strategy
  - article-pipeline
  - copy-sem-travessao
  - steel-frame-domain
workflow: workflow-conteudo
prompts_relacionados:
  - blog-brainstorm
  - blog-pesquisa
  - blog-criacao
  - article-implementation-prompt
bases_relacionadas:
  - artigos
  - calendario
  - kpis
subagents_uteis:
  - pragmatic-code-review
---

# Blog — Projeto

> Hub do projeto Blog. Atualizado semanalmente via `/standup` (segunda 9h) e `/wrap-up` (sexta 17h). Source of truth do estado do projeto.

## Status atual

> [!info] Atualizado em 14/12/2026
> **71 artigos publicados** no Supabase, contados nesta data. Seis são de 14/12: contrato de obra, laje seca, IPTU 2027, Selic 2027, obra na chuva e ampliação vertical. Quatro foram atualizados no mesmo dia: cronograma, telhado, construir em 2027 e orçamento. Os números de indexação e tráfego deste hub seguem com a data do snapshot de cada um; os mais recentes estão em [[dados-desempenho-dez-2026]].

Dados de publicação e pipeline verificados em 2026-09-16 contra Supabase; indexação permanece no snapshot GSC de 2026-07-30.

**43 artigos publicados**, 34 indexados no último snapshot. O bloqueio P0 de indexação que dominava este hub desde abril **está encerrado** — o texto anterior dizia "1 de 35 indexados", número que já estava errado quando foi escrito.

Último post: `quanto-custa-projeto-casa`, publicado em 2026-08-25. Segundo artigo
produzido inteiro dentro do `/conteudo`, depois de `custos-ocultos-construcao-2026`
em 18/08, que foi o primeiro e também o primeiro em que a leitura de métricas entrou
**antes** da escrita.

O cluster de custo passou a ter quatro páginas com intenções separadas: preço por m²
(página-mãe), casa de 100 m², o que estoura durante a obra e o preço dos projetos.
Nenhuma republica a faixa de preço da outra, e as três novas linkam para a mãe.

**A divergência vault ↔ produção foi encerrada em 2026-07-30**: dos 6 arquivos do vault fora do ar, 3 eram renomeações (arquivadas) e 3 eram artigos inéditos, dos quais 1 foi publicado e 2 foram para backlog. A seção histórica abaixo fica como registro de como o descompasso foi diagnosticado.

`ideias/` foi reposta em 2026-07-29 com 44 pautas até dezembro
(`ideas-2026-{08..12}.md`). O estado dessas pautas vive no
[[quadro-conteudo]]; `pesquisa/` saiu do fluxo e `drafts/` contém apenas o
markdown ativo referenciado por `draft_path`.

Tráfego seguiu crescendo: 1.179 users em junho, 1.407 nos primeiros 26 dias de julho. Mas o crescimento vem de um ativo só (`custo-steel-frame-m2-2026` = 52% dos pageviews), não da cadência.

## Bloqueios ativos

- [x] ~~**Vault divergente da produção (P0)**~~ — encerrado em 2026-07-30. Os 6 do vault fora do ar foram classificados por similaridade de conteúdo: 3 são renomeações (arquivar) e 3 são artigos completos nunca publicados, dos quais `mitos-verdades-steel-frame` já foi ao ar. Ver seção abaixo
- [x] ~~**Pipeline vazio (P0)**~~: resolvido em 2026-07-29. 44 pautas planejadas até dez/2026 em [[2026-08-calendario-editorial]], serializadas em `ideias/ideas-2026-{08..12}.md`. Briefing executável em [[2026-08-playbook-pautas]]
- [x] ~~**Canibalização de custo (P0)**~~ — reposicionamento publicado em 2026-08-12. `quanto-custa-construir-steel-frame-precos-m2-2026` acumulava 17.759 impressões e CTR 1,15% em 90 dias competindo com a página-mãe; passou a responder a metragem de 100 m², que é intenção própria e não tinha página. Slug, `published_at` e categoria preservados. `custo-steel-frame-m2-2026` segue como página-mãe do intent amplo por m², linkada no corpo. Ver [[2026-07-diagnostico-editorial]]
- [x] ~~**CTR de 8 páginas com impressão alta (P0)**~~ — meta tags reescritas em produção em 2026-07-30. Linha de base registrada em [[2026-08-calendario-editorial]]; o relatório do cron de 01/09 mede o efeito
- [x] ~~**Contradição de preço** em `custo-steel-frame-m2-2026`~~ — resolvida em 2026-07-30. Faixa canônica: **R$ 3.015 a R$ 6.091/m²** (Sudeste)
- [x] ~~**4 artigos sem answer_summary** (P1)~~ — preenchidos em 2026-07-30, 98 a 102 palavras cada, com dado quantitativo do próprio corpo
- [x] ~~**12 categorias inconsistentes**~~ — normalizadas em 2026-08-06 para Guias e Tutoriais, Tecnologia e Inovação, Mercado e Custos, Segurança e Normas e Sustentabilidade. Código tolerante a aliases foi entregue antes da migration 012; migration aplicada e conferida em produção (16/9/8/3/4 = 40 posts, featured único); `/artigo` e [[article-pipeline]] rejeitam valores fora da lista canônica
- [x] ~~**9 artigos são carcaças (P0)**~~ — resolvidos em 2026-07-30. **4** sem substituto ficaram no ar com `noindex, follow`; **5** com substituto foram consolidadas por **301**, com 14 links internos reescritos. Backlog de reescrita em [[2026-07-thin-content-mapa]]
- [ ] **3 artigos fora do índice** (P1): `steel-frame-aguenta-vento-forte` (URL unknown), `steel-frame-laje-de-concreto` (discovered), `steel-frame-vantagens-desvantagens` (crawled). Eram 4; ver [[seo-aeo]]

> [!danger] Publicar não indexa, e o fluxo deixava esse passo de fora
> Descoberto em 2026-08-25, por pergunta do Bruno e não por verificação minha.
> Os dois artigos publicados pelo `/conteudo`, `custos-ocultos-construcao-2026`
> (18/08) e `quanto-custa-projeto-casa` (25/08), estavam em
> `Discovered - currently not indexed` com `lastCrawlTime` **nunca**. O de custos
> ocultos ficou assim por uma semana. Os dois estavam no sitemap desde a
> publicação, o que não bastou.
>
> A solicitação manual no Search Console levou ambos a `Crawled` no mesmo dia e a
> **`Submitted and indexed`** em 48 horas, verificado em 27/08. O caminho completo
> serve de linha de base: `Discovered` com crawl nunca, `Crawled` no dia do
> pedido, indexado em dois dias.
>
> **Causa**: o `/artigo publicar` mandava "lembrar o Bruno de solicitar
> indexação", e lembrete depende de alguém lembrar. Falhou nas duas publicações
> seguidas. O passo virou item explícito na etapa de documentação do
> `/conteudo`, com pendência canônica por artigo publicado. A API de indexação do
> Google não substitui isso, porque aceita apenas `JobPosting` e
> `BroadcastEvent`.
>
> Conferir com `node --env-file=.env.local scripts/analytics/adhoc-inspect-urls.mjs <slug>`.
- [x] ~~**`quanto-custa-construir-steel-frame-precos-m2-2026` com `published_at` nulo**~~ — corrigido em 2026-07-30 para `created_at` (2026-01-26). Além da ordenação, o nulo tirava o artigo do RSS, deixava o schema Article sem `datePublished` e fazia o sitemap declarar `lastmod` = agora a cada crawl
- [x] ~~@codex Rebasear separadamente a página-mãe de custo na série Arquitecasa de abril/2026~~ — publicada em 16/09/2026 na mesma URL, com o intervalo acadêmico de 18,1% a 49,5% sempre acompanhado do escopo

## Próximos 7 dias

> [!info] Handoff de 14/12/2026
> Calendário até 28/02/2027, decisões pendentes e próximos passos em [[handoff-2026-12-14-conteudo-dez-fev]].
> Tem precedência sobre os itens mais antigos abaixo.
> Faltam publicar 4 artigos do lote: tendências 2027 (post em 04/01), preço e CUB (07/01), checklist de obra (10/02) e ENCE (25/02).

> [!info] Handoff de sessão em 27/10/2026
> A sessão de conteúdo foi encerrada por troca de conta do Claude Code.
> Contexto completo, gotchas de ambiente e o que falta em
> [[handoff-2026-10-27-claude-code]].

- [x] Confirmado em 27/10: os 4 artigos republicados em 20/10 (telhado, casa
  valoriza, anatomia da parede, quanto custa o projeto) estão no repositório
  (PR #144) e no ar; a capa de `anatomia-parede-steel-frame` responde 200
- [x] As cinco solicitações dos sócios de 16/09 (fachada, hidráulica, projeto
  integrado, automação, instalações internacionais) estão com blog e LinkedIn
  produzidos; os cinco artigos estão publicados com capa real desde 23/09.
  Reconciliado em 25/10
- [x] Confirmado em 25/10: o fix de `meta_title`/`description` do artigo
  campeão `custo-steel-frame-m2-2026`, preparado em 20/10 em resposta a
  [[2026-10-diagnostico-queda-trafego]], já está em produção desde 20/10
  (`posts.updated_at`). Falta medir o CTR de 7 dias contra a base de 3,0%
- [x] Pauta nova criada em 25/10 a pedido dos sócios: `c7db4c6d` ("Capital
  próprio, banco, fintech ou consórcio"), pilar de comparação que não duplica
  o acervo de financiamento existente. Agendada para 14/12, S20, junto de
  "Vale a pena começar a obra em 2027"
- [x] Pauta de backlog `f52ed1a2` ("Parede sob medida", sugestão do Bertevas
  em 22/09) agendada para 15/02/2027, S29, junto de "Tendências 2027"
- [x] ~~@codex Executar pesquisa e produção das cinco solicitações dos sócios~~
  — concluído, ver item acima

- [ ] @bruno Pedir reindexação no Search Console das URLs publicadas desde 20/09 que ainda não foram pedidas (as 5 do lote dos sócios e as 4 de 20/10) #pendencia
- [ ] @codex Conferir as composições SINAPI do telhado contra a tabela oficial antes de divulgar o número no LinkedIn #pendencia
- [ ] @bruno Enviar os orçamentos em anexo para a pauta "Orçamento de obra em steel frame"; sem eles ela não sai #pendencia
- [ ] @codex Produzir os componentes e publicar o próximo da fila, o guia de normas (`normas-light-steel-frame-brasil`); triagem dos 17 rascunhos e calendário em [[2026-10-reedicao-rascunhos-e-calendario]] #pendencia

- [ ] @bruno Publicar a revisão já aprovada de `financiar-construcao-light-steel-frame` da pauta `72133a0d`; o LinkedIn foi publicado em 12/09/2026 e reconciliado no quadro #pendencia

- [x] Página-mãe `custo-steel-frame-m2-2026` revisada, aprovada e republicada em 16/09 pela pauta `0197a729`; slug e `published_at` original preservados

- [x] Semana S1: artigo de ICMS publicado e reconciliado com a pauta
- [x] Pesquisa e criação exercitadas na pauta de casa LSF de 100 m²
- [x] ~~@codex Ajustar `/artigo publicar` para substituir atomicamente o markdown já existente em `publicados/`~~ — entregue em 2026-08-12 (commit `ff01eb0`). `produzir` detecta `status='published'`, não toca no post e guarda a revisão em `conteudo_pautas.post_draft_payload`; `publicar` troca o markdown com backup e `desfazer()`, e a RPC da migration 030 aplica o payload só depois da aprovação. A URL indexada não sai do ar em momento nenhum
- [x] ~~@bruno Subir a capa Blog, vincular o post indexado e executar `/artigo produzir` → aprovação → `/artigo publicar`~~ — concluído em 2026-08-12. `published_at` original (2026-01-26) preservado: para o Google é a mesma página atualizada, não um artigo novo

- [x] Semana S1 de agosto: `custos-ocultos-construcao-2026` publicado (post `ea61e24e`). Pauta `d29d7fee` fechada nos dois canais
- [x] ~~@bruno Fazer o deploy da capa de `custos-ocultos-construcao-2026`~~ — concluído em 2026-08-18 pelo merge do PR #60; a capa passou a responder 200
- [x] Semana S2 de agosto: `quanto-custa-projeto-casa` publicado (post `b562489f`). Pauta `0fbdbc5d` aprovada nos dois canais
- [x] ~~@bruno Fazer o deploy da capa de `quanto-custa-projeto-casa`~~ — concluído em 2026-08-25 pelo merge do PR #64; capa verificada carregando em 800×533
- [x] ~~Solicitar indexação dos dois artigos publicados pelo fluxo~~ — feito pelo Bruno em 2026-08-25; os dois saíram de `Discovered` com crawl nunca para `Crawled` no mesmo dia
- [x] Semana S3 de agosto: `terreno-em-declive-quanto-encarece` publicado (post `421d4f51`). Pauta `9c51c605` aprovada nos dois canais
- [ ] @bruno Solicitar indexação de https://www.berkahn.com.br/atualidades/terreno-em-declive-quanto-encarece no Search Console #pendencia
- [x] ~~Reconferir se os dois artigos passaram de `Crawled` para indexado~~ — verificado em 2026-08-27: os dois estão **`Submitted and indexed`** com veredito `PASS`, dois dias depois da submissão. O caminho completo foi `Discovered` com crawl nunca, depois `Crawled` no dia do pedido, depois indexado em 48 h. Serve de linha de base para a próxima publicação

> [!note] `orcamento-steel-frame` e `hold-downs-ancoragens` saíram do fluxo semanal
> Foram para backlog sem data em 2026-07-30, cada um com bloqueio nomeado. Ver "Backlog: os 2 artigos prontos que não vão ao ar agora" abaixo. **Não puxar para a semana sem antes ter os números** — publicar `orcamento-steel-frame` como está adiciona uma terceira faixa de preço ao acervo.

## KPIs (snapshot)

| Métrica | Atual | Meta | Δ |
|---------|-------|------|---|
| Posts publicados (total) | 40 | — | ✅ |
| Indexados Google | 34/40 | 40 | -6 no snapshot anterior ao post novo |
| Dias desde o último post | 0 | 7 | ✅ |
| Slugs divergentes vault ↔ produção | 0 | 0 | ✅ 2026-07-30 |
| Soft 404 em `/atualidades/` | resolvido | — | ✅ 2026-07-30 |
| Posts carcaça (<55 palavras) | 9 | 0 | 4 noindex + 5 em 301 ✅ |
| Artigos indexáveis (com conteúdo) | 29 | 33 | reescrever 4 |
| Posts sem answer_summary | 0 | 0 | ✅ |
| Páginas de CTR baixo corrigidas | 9 | — | ✅ 2026-07-30 |
| Artigos no funil (drafts+ideias+pesquisa) | 44 planejados | ≥2 | ✅ |
| CTR de `quanto-custa-construir-...` | 1,15% | >3% | ⚠️ P0 |
| Concentração de cliques no artigo #1 | 78% | <55% | ⚠️ |

## Divergência vault ↔ produção (2026-07-29)

`40-content/blog/publicados/` **não é source-of-truth confiável**. Ambos os lados têm 38 arquivos, mas 12 slugs divergem.

**No ar, sem arquivo no vault** — ✅ **resolvido em 2026-07-29**, mas eram **4**, não 6:

Os 4 abaixo foram reconstruídos a partir do Supabase e agora estão em `publicados/`. Cada um traz um callout marcando que os campos curatoriais (`palavras_chave`, tags `domain/`, `linkedin_slug`, `material_visual_slug`) ficaram vazios e precisam de curadoria.

`anatomia-parede-steel-frame` e `energia-solar-residencial` **já existiam em `main`, curados**. A ausência era artefato de a sessão ter rodado na branch `design/institucional-monografia`, que está 3 commits atrás de `main` (merge-base `a149b47`) e portanto nunca teve esses arquivos. Nada foi deletado, e mergear aquela branch não apaga nada. Restaurados de `main` na working tree local.

**Lição**: contar arquivos em `publicados/` só é confiável na branch certa. Para saber o que está no ar, a fonte é o Supabase, não a pasta.

| Publicado | Slug | Observação |
|---|---|---|
| 2024-10-25 | `tendencias-construcao-modular-2025` | data anterior ao vault |
| 2026-03-16 | `custo-steel-frame-m2-2026` | **maior ativo: 78% dos cliques, 52% dos pageviews** |
| 2026-03-16 | `steel-frame-vs-wood-frame` | |
| 2026-04-27 | `reforma-tributaria-construcao-industrializada` | também sem `answer_summary` |
| 2026-07-14 | `energia-solar-residencial` | recente |
| 2026-07-20 | `anatomia-parede-steel-frame` | **último post publicado** |

**No vault, fora do ar (6)** — ✅ **classificados em 2026-07-30** por comparação de conteúdo (similaridade de trigramas contra todos os posts em produção). São dois grupos distintos:

**Renomeações — arquivar o do vault, o conteúdo está no ar com outro slug:**

| Arquivo do vault | É o mesmo artigo que | Similaridade |
|---|---|---:|
| `berkahn-reforma-construcao-industrializada` | `reforma-tributaria-construcao-industrializada` | **92%** |
| `normas-lsf` | `normas-light-steel-frame-brasil` | **67%** |
| `alvenaria-vs-drywall` | `drywall-ou-alvenaria` | **63%** |

O `berkahn-reforma-...` é o de frontmatter corrompido (`title: **O que efetivamente mudou**`). ✅ **Arquivados em 2026-07-30** em `99-archive/blog-publicados-arquivados/` com sufixo `-renamed`; os 3 backlinks foram repontados para os slugs canônicos.

**Artigos completos que nunca foram publicados** — similaridade máxima abaixo de 2% contra tudo que está no ar, ou seja, conteúdo único:

Contagens de **corpo publicável** (sem frontmatter e sem o bloco "ESPECIFICAÇÕES TÉCNICAS", que é instrução de produção). O arquivo inteiro tem ~400 a 900 palavras a mais.

| Arquivo | Corpo | Tema | Demanda |
|---|---:|---|---|
| `hold-downs-ancoragens` | **2.490** | Caminho de cargas, hold-downs, ancoragem | Técnica: baixa por si só |
| ~~`mitos-verdades-steel-frame`~~ | 2.496 | ✅ **Publicado em 2026-07-30** | — |
| `orcamento-steel-frame` | **2.354** | Custo com 8 estudos acadêmicos, CUB/SP e SINAPI | **Custo: 78,5% das impressões** |

Eram ~7.300 palavras de corpo prontas enquanto o blog carregava 9 artigos de menos de 55 palavras publicados. As URLs retornavam soft 404 — desde 2026-07-30 retornam **404 de verdade** (ver abaixo).

✅ **`mitos-verdades-steel-frame` foi publicado em 2026-07-30** (4 componentes, capa gerada do banco de imagens). Restam dois, ambos em backlog.

### Backlog: os 2 artigos prontos que não vão ao ar agora

**Decisão de 2026-07-30: ambos para backlog, sem data.** Não é adiamento por falta de tempo — cada um tem um bloqueio nomeado, e publicar sem resolvê-lo piora o acervo em vez de melhorar.

**`orcamento-steel-frame`** (2.354 palavras de corpo). Bloqueio: **todo o eixo de preço está um ano defasado e conflita com o que já está no ar.**

- Ancora no Índice Arquitecasa de **janeiro/2025** (R$ 2.979 a 5.926/m² no Sudeste). O canônico é **dezembro/2025** (R$ 3.015 a 6.091/m²), e a fonte disso é [[40-content/blog/publicados/financiar-construcao-light-steel-frame|financiar-construcao-light-steel-frame]]
- Selic e taxa da Caixa são de 2025 — o dado mais perecível do texto
- Preços unitários de 2025: placa cimentícia, basecoat, tarifa de energia, caçamba, terreno
- Diz LSF a 250 kg/m² e vida útil de 90 anos; [[mitos-verdades-steel-frame]], **publicado**, diz 60 a 100 kg/m² e "acima de 100 anos". O corpus publicado manda

**Para destravar**: a série Arquitecasa dez/2025 e a Selic/taxa Caixa vigentes. Sem os números, a revisão vira invenção.

**Decisão de canonical, quando for publicado**: `custo-steel-frame-m2-2026` continua sendo a página de "quanto custa o m²" — é o maior ativo do site. `orcamento-steel-frame` entra pelo ângulo que nenhuma outra página tem (comparação LSF × alvenaria com 8 estudos acadêmicos, breakdown por etapa, TCO de 20 anos), mirando "steel frame é mais barato que alvenaria" (480 impressões/mês em 3 variantes, sem post dedicado). Na prática: sai o "2025" do título, sai a tabela de preço/m² do FAQ, e a pergunta de preço linka para a página-mãe em vez de responder com uma terceira faixa.

**`hold-downs-ancoragens`** (2.490 palavras). Sem bloqueio de dado — não tem número perecível nem sobreposição de cluster. Bloqueio é de custo/benefício: conteúdo técnico rendeu **3 cliques em 90 dias** ([[2026-07-diagnostico-editorial]]), e ele depende de 4 ilustrações técnicas a produzir. Publicável a qualquer momento que sobrar folga.

### ✅ Resolvido: soft 404 em todo `/atualidades/`

Qualquer slug inexistente retornava **HTTP 200** com a página de erro no corpo. **Causa: os `loading.tsx`.** Um `loading.tsx` cria um boundary de Suspense sobre o segmento; o Next descarrega o shell com 200 antes de o `notFound()` ser alcançado, e o status não pode mais mudar.

Foram necessários **os dois**: `app/atualidades/loading.tsx` envolve o segmento `[slug]` também, então remover só o filho não resolvia — foi o que me custou duas rodadas de teste.

**Hipóteses testadas e descartadas** (registradas para ninguém repetir o caminho):

| Suspeito | Teste | Veredicto |
|---|---|---|
| `revalidate = 60` + `dynamicParams` | build sem `revalidate` | ❌ ainda 200 |
| `await cookies()` forçando render dinâmico | `/orcamento/estimativa/[id]` é `force-dynamic`, chama Supabase e devolve **404** | ❌ inocente |
| `notFound()` no lugar errado | antecipar para `generateMetadata` | ❌ no Next 15 a metadata também é streamed |
| `loading.tsx` | build sem os dois, com `revalidate` presente | ✅ **404** |

O motivo está em comentário no `app/atualidades/[slug]/page.tsx` para o skeleton não voltar sem querer. Se ele for necessário de novo, precisa ficar **abaixo** do ponto que decide o `notFound` (ex.: Suspense só em volta dos relacionados).

> `app/admin/analytics/loading.tsx` tem o mesmo padrão sobre um `notFound()`. Fica, porque a rota é autenticada e soft 404 lá não tem custo de crawl.

### Faixa de preço canônica (resolvido em 2026-07-30)

`custo-steel-frame-m2-2026` contradizia a si mesma sobre preço. O corpo, os componentes e a `meta_description` diziam **R$ 3.015 a R$ 6.091/m²** (Sudeste); só o `answer_summary` dizia R$ 2.500 a R$ 4.500. Foi ele o corrigido.

**Toda pauta que citar preço usa R$ 3.015 a R$ 6.091/m² e nenhuma outra faixa.**

> KPIs FLAT no frontmatter (`kpi_*`). Agregados por [[kpis.base]].

## Contexto aplicado

- [[berkahn-brand]] — voz, pilares (leveza/previsibilidade/limpeza), ICP, vícios proibidos
- [[seo-aeo-strategy]] — passage-level, ski ramp, hierarquia headings, schema.org
- [[article-pipeline]] — pipeline técnico, 19 componentes interativos, schema Supabase
- [[quadro-conteudo]] — o quadro em `/admin/conteudo`: a pauta é a unidade de trabalho, e desde 2026-08-06 `/pesquisa` grava lá em vez de criar `.md` no vault
- [[copy-sem-travessao]] — regra de copy (sem travessão `—`)
- [[steel-frame-domain]] — domínio LSF (normas, custos, fogo, acústica)

## Workflow & prompts

- Workflow: [[workflow-conteudo]] — pipeline editorial 4 etapas + cadência
- Prompts (LOCKED): [[blog-brainstorm]] · [[blog-pesquisa]] · [[blog-criacao]] · [[article-implementation-prompt]]
- Outputs em: `40-content/blog/{ideias,pesquisa,drafts,publicados}/`

## Bases relacionadas

- [[artigos.base]] — Publicados / Drafts / SEO incompleto
- [[calendario.base]] — Pipeline cards + próximos 30 dias + backlog
- [[kpis.base]] — agrega `kpi_*` (criada em Sprint 3)

## Subagents úteis

- `@pragmatic-code-review` — review de componentes React novos em `components/article/`
- `@security-review` — antes de PRs com mudanças no CLI de conteúdo ou Supabase keys

## Materiais de apoio

- [[indices-capas-blog]] — acervo de capas; lote de 20 pautas de setembro vinculado no quadro e preparado para Blog/LinkedIn
- Capas em produção: `public/images/img_blog/[slug]/cover.webp`

## Histórico recente

- 2026-09-05 e 06: **20 fluxos produzidos em dois lotes**, com 15 artigos novos, 4 reposicionamentos e 1 bloqueado. Ordem de publicação e restrições vinculantes em [[2026-09-lote-20-fronteiras]]; as decisões por extenso ficam no bloco Pesquisa de cada card. Nenhum `produzir` rodou: o lote para no draft registrado porque o CLI exige capa staging. O que o gate individual não via virou script: `scripts/conteudo/check-lote-linkedin.mjs` confere fórmula no conjunto, e achou 7 de 10 CTAs abrindo com a mesma construção no primeiro lote

- 2026-09-09: **título duplicado corrigido em 9 artigos indexáveis.** A página renderiza `post.title` como hero `<h1>` e o `renderMarkdown` converte o `#` do `content` em `<h2>`, então o título aparecia duas vezes. Verificado em produção antes e depois em `drywall-st-ru-rf` e `steel-frame-no-mundo`. Oito eram repetição literal do título e a linha saiu; `reforma-tributaria-construcao-industrializada` usava `#` como nível de seção, com 6 deles e 6 subníveis em `##`, então a hierarquia inteira foi rebaixada em cascata para não transformar subnível em irmão do pai. Corrigido no Supabase e espelhado no vault, com backup do `content` anterior em `scripts/.cache/backup-content/`. **Artigos novos já estavam protegidos**: `corpoPublicavelDoMarkdown` aborta com "H1 no corpo", e esses nove são anteriores ao guard. Os outros 9 posts com H1 são os stubs geridos pelo thin-content e ficaram intocados de propósito
- 2026-09-09: registro de um erro meu de leitura, para não se repetir. Reportei os 9 artigos com `content` de 135 a 570 caracteres como achado novo e urgente. **Já estavam diagnosticados e resolvidos desde 30/07**, em [[2026-07-thin-content-mapa]]: 4 sem substituto com `noindex, follow` e 5 consolidados por 301, controlados por `lib/seo/thin-content.ts`. Confirmado em produção: `guia-definitivo` e `isolamento-termico` respondem 200 com `noindex, follow`; `financiamento-construcao-steel-frame` e `certificacoes-steel-frame` respondem 308 para o destino correto. A métrica que li como sintoma de página quebrada (2 pageviews, 3 s) é **consequência do noindex**, não causa. Regra que fica: antes de tratar acervo publicado como defeito, ler `40-content/estrategia/` e `lib/seo/` primeiro. O que resta ali é o backlog de reescrita, com `guia-definitivo-steel-frame-brasil` em primeiro lugar, e é trabalho de conteúdo, não correção de bug

- 2026-08-27: `terreno-em-declive-quanto-encarece` publicado (`kpi_publicados` 42 → 43). Terceira volta completa do `/conteudo`. O passo de métricas devolveu "artigo novo" de novo, e desta vez o argumento é forte: nenhuma query de terreno ou declive aparece no top 20 do GSC de julho, que é inteiro de custo por m². Os dois vizinhos, `fundacao-steel-frame` com 2 cliques e `fundacao-steel-frame-vs-alvenaria` com 10, tocam o tema de passagem, então o artigo manda a decisão de tipo de fundação para eles por link interno e fica com a quantificação. Descartada de propósito a composição SINAPI 100350 de muro de arrimo, que **não tem preço publicado para São Paulo** em julho de 2026: usar a média nacional de agosto de 2024 seria o mesmo erro que o artigo critica nos agregadores, e dizer isso no texto virou diferencial. Fontes: SINAPI São Paulo julho/2026 com código de composição e a Lei de Obras 16.642/17, que obriga licenciamento acima de 1,50 m de desnível ou 1.000 m³

- 2026-08-25: `quanto-custa-projeto-casa` publicado (`kpi_publicados` 41 → 42). Segunda volta completa do `/conteudo`, e a primeira em que o passo de métricas devolveu "artigo novo" em vez de reposicionamento: a keyword é de custo, mas nenhum dos 41 publicados tratava do preço dos **projetos**, só do preço da obra. Descartados na pesquisa a tabela do DER-ES (referencial de obra pública rodoviária, precisão falsa para casa) e a alegação de que o CADE proibiu tabela mínima do CAU (a página oficial do conselho não sustenta). Fonte usada: Resolução nº 64 do CAU/BR de 8/11/2013 mais o CUB do Sinduscon-SP
- 2026-08-18: `custos-ocultos-construcao-2026` publicado (`kpi_publicados` 40 → 41), primeiro artigo produzido de ponta a ponta pelo `/conteudo`. O comando ganhou três passos que faltavam: leitura de métricas antes de escrever, prompt escrito para a capa do Blog e fechamento de documentação no mesmo run. O passo de métricas se pagou na estreia, ao revelar que o cluster de custo já tinha duas páginas indexadas disputando a intenção, o que definiu o recorte do texto. Ver [[quadro-conteudo]]
- 2026-08-06: taxonomia consolidada em cinco categorias; redesign editorial de `/atualidades` entregue com ISR 60 e payload reduzido. Ver [[home-redesign-direcao]] e [[article-pipeline]]

- 2026-07-20: standup — `kpi_publicados` 37 → 38 (novo: `steel-frame-laje-de-concreto`, publicado 2026-07-08). 3 aprendizados de pipeline adicionados em [[article-pipeline]] (H1 duplica título; `NormsSection` título fixo; `StatHighlight` trunca decimais).
- 2026-05-22: hub criado; sprint 1 do plano de reorganização do vault
- 2026-05-21: vault migrado, artigos arquivados em `40-content/blog/publicados/`
- 2026-04-13: pipeline /brainstorm → /pesquisa → /criacao → /artigo estabilizado
