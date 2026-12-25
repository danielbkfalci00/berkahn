---
tipo: meta
criado: 2026-05-21
atualizado: 2026-08-27
tags:
  - status/active
ai_summary: MOC do vault. Quadro é o hub operacional; CRM e aprendizado usam Supabase. Hubs guardam fatos e tarefas canônicas, enquanto MOC_Pendencias agrega #pendencia sem copiar contexto. calendario.base continua acervo, não pipeline.
status: active
---

# MOC — Map of Content

Mapa temático do vault Berkahn. Para visão estrutural (por pasta), ver [[../index|index]].

## 🚀 Projetos Ativos (hubs first-class)

| Projeto | Status | Bloqueio principal | Workflow | Atualizado |
|---------|--------|--------------------|----------|------------|
| [[blog]] | active | Revisão de casa LSF 100 m² staged; falta aprovação humana e publicação | [[workflow-conteudo]] | 2026-08-27 |
| [[linkedin]] | active | Três pautas aprovadas aguardam publicação manual e URL/data | [[workflow-conteudo]] | 2026-08-25 |
| [[site]] | active | Smoke multidispositivo; Pages neutralizado, falta encerramento administrativo | [[workflow-site]] | 2026-08-27 |
| [[seo-aeo]] | active | Baselines de conversão/IA prontos; decisões aguardam janelas de 7/28 dias | [[workflow-seo]] | 2026-08-27 |
| [[apresentacoes]] | active | Roteiros parcialmente versionados; falta smoke dos 16 slides | [[workflow-comercial]] | 2026-08-27 |
| [[00-meta/projetos/materiais|materiais]] | active | Banco catalogado; institucional v4 e 4 capas órfãs pendentes | [[workflow-material]] | 2026-07-20 |
| [[pesquisas]] | active | Validar custos por etapa com dado interno anonimizado | [[workflow-pesquisa]] | 2026-08-11 |
| [[orcamento-automacao]] | active | MVP em produção; falta smoke E2E do PDF | [[workflow-site]] | 2026-06-30 |

**Dashboards dinâmicos**: [[projetos.base]] · [[kpis.base]] · [[conhecimento.base]] · [[materiais.base]]
**Sprint atual**: [[sprint-ativa]] · **Standups**: `00-meta/standup/` · **Wrap-ups**: `00-meta/wrap-up/`

## 🧠 Memória

Memória persistente do projeto:
- [[perfil-bruno]] — Único marketing da Berkahn
- [[copy-sem-travessao]] — Regra anti-travessão em copy
- [[prompts-calibrados]] — Prompts intocáveis sem permissão
- [[workflow-conteudo]] — Pipeline editorial
- [[supabase-config]] — Config Supabase
- [[git-remote]] — Remote git config
- [[blog-pipeline]] — Slugs, placeholders, paths
- [[artigos-publicados]] — Registro de slugs

Índice completo: [[10-memory/MEMORY]]

## 📚 Contexto de domínio

Conhecimento que orienta o trabalho:
- [[berkahn-brand]] — Identidade, voz, ICP
- [[steel-frame-domain]] — Técnica LSF
- [[design-principles]] — Design system
- [[article-pipeline]] — Pipeline técnico blog
- [[analytics-calor]] — Por que o dashboard via 20 de 1.126 queries, e a regra do teto
- [[quadro-conteudo]] — Fonte operacional, edição inline/tags, fila Codex, leads e aprendizado
- [[seo-aeo-strategy]] — Estratégia SEO + AEO
- [[presentation-system]] — Sistema apresentação

## 🔒 Prompts (calibrados)

Por workstream:
- **Blog (LOCKED 🔒)**: [[blog-brainstorm]] → [[blog-pesquisa]] → [[blog-criacao]] → [[article-implementation-prompt]]
- **LinkedIn (LOCKED 🔒)**: [[linkedin-post]]
- **Quick add (LOCKED 🔒, legado)**: [[add-article]] — preservado como referência; o fluxo atual usa `scripts/conteudo/pauta.mjs`
- **Material (flexível)**: [[canva-briefing]]
- **Apresentação (flexível)**: [[presentation-slide]]
- **SEO (flexível)**: [[seo-page-audit]]

Índice + regras: [[30-prompts/README]]

## 📝 Conteúdo (40-content)

- **Blog publicados**: 38 artigos em `40-content/blog/publicados/`
- **Drafts**: `40-content/blog/drafts/`
- **Ideias**: `40-content/blog/ideias/ideas-YYYY-MM.md`
- **Pesquisa editorial**: bloco da pauta no [[quadro-conteudo]]
- **LinkedIn legado**: `40-content/linkedin/` (quatro pastas congeladas)
- **Apresentações**: `40-content/apresentacoes/`
- **Materiais**: `40-content/materiais/`
- **Auditorias SEO**: `40-content/auditorias-seo/`
- **Estratégia editorial**: `40-content/estrategia/` — [[2026-07-diagnostico-editorial]] · [[2026-08-calendario-editorial]] · [[2026-08-playbook-pautas]] · [[2026-07-thin-content-mapa]]

Query do acervo: [[artigos.base]] | [[calendario.base]] · Operação: [[quadro-conteudo]]

## 🎨 Brand + 🏗️ Arquitetura

- [[guia-design-berkahn]] — Materiais físicos/digitais
- [[logos]] — Inventário (PNGs em `Docs/brand/logos/`)
- [[stack-nextjs-supabase]] — Stack técnica
- [[admin-setup]] — Painel admin
- [[comentarios-inline-documentacoes]] — Comentários inline nas documentações
- [[admin-feedback]] — Mural de feedback do admin em `/admin/feedback`, botão flutuante e CLI para o Claude
- [[quadro-conteudo]] — Quadro Kanban de pautas em `/admin/conteudo`, e por que os comandos gravam no banco
- [[analytics-calor]] — Coleta truncada em 20 de 1.126 queries, e as três matrizes de calor que isso destravou
- [[google-sheets]] — Legado desativado; Supabase é a fonte operacional
- [[blog-infra-vs-wordpress]] — Comparativo

## 📊 Queries (Bases)

**Originais**:
- [[artigos.base]] — Publicados / Drafts / SEO incompleto / **Sem ai_summary / Sem answer_summary / Sem capa / Por domínio**
- [[memoria.base]] — Memória por subtipo / atualizadas
- [[calendario.base]] — Pipeline / próximos 30 dias / backlog / **Por projeto**
- [[tarefas.base]] — Em aberto / por prioridade / **Por projeto**

**Novas (Sprint 3)**:
- [[projetos.base]] — 8 hubs first-class, status, cards, stale
- [[kpis.base]] — Dashboard cross-projeto, atrasados (<80% meta), auditorias SEO
- [[conhecimento.base]] — 10 atomic notes LSF em 70-knowledge/, mais usados, órfãs
- [[materiais.base]] — Índices binários, por projeto, com órfãos/duplicatas

## 🔧 Workflow

- **Handoff vivo, conteúdo e site (2026-12-23)**: [[handoff-2026-12-23-conteudo-site]] (ler primeiro ao retomar Blog, LinkedIn, vídeos ou imagens)
- **Handoff admin/analytics/leads (2026-11-13)**: [[handoff-2026-11-13-admin-analytics]] — ler primeiro ao retomar o admin
- **Sprint ativa**: [[sprint-ativa]]
- **Standup** (`/standup`): auto via scheduled-task `berkahn-standup-semanal` (segunda 9h) → escreve em `00-meta/standup/YYYY-MM-DD.md`
- **Wrap-up** (`/wrap-up`): auto via scheduled-task `berkahn-wrapup-semanal` (sexta 17h) → escreve em `00-meta/wrap-up/YYYY-MM-DD.md`
- **Daily notes**: usar template `template-daily.md` (linka projetos do dia)
- **Workflows por projeto**: [[workflow-conteudo]] · [[workflow-site]] · [[workflow-seo]] · [[workflow-comercial]] · [[workflow-material]] · [[workflow-pesquisa]]
- **Validação**: `node scripts/vault-validate.mjs` (manual ou via /standup, /wrap-up)
- **Backfill scripts**: `scripts/vault-backfill-articles.mjs`, `scripts/vault-backfill-ai-summary.mjs`, `scripts/vault-supabase-resync.mjs` — ver `scripts/VAULT-SCRIPTS-README.md`

## MOC_Pendencias

As tarefas vivem uma única vez no hub ou nota responsável, sempre no formato
`- [ ] @responsavel … #pendencia`. Esta busca nativa apenas as agrega:

```query
tag:#pendencia
```

## 📐 Diagramas

- `90-canvas/pipeline-conteudo.canvas` — Pipeline 4-etapas visual
