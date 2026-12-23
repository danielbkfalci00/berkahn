---
tipo: meta
criado: 2026-05-21
atualizado: 2026-12-14
tags:
  - status/active
ai_summary: Auditoria de mudanças estruturais do vault Berkahn. Append-only — toda decisão arquitetural significativa é registrada aqui.
status: active
---

# Vault CHANGELOG

Histórico de mudanças estruturais do vault. Append-only.

## 2026-12-23: textos do blog até março, guiados pelas buscas

- Dez revisões e um artigo novo prontos, com fonte lida no dia. Cinco foram publicados em 23/12,
  quatro estão guardados no admin e dois esperam card. Lista e datas em `40-content/linkedin/2026-12-a-2027-02/calendario.md`
- **CBS:** o STF homologou em 21/12 o adiamento de 1º de janeiro para 1º de março de 2027. Os
  três artigos que diziam janeiro foram corrigidos e publicados no mesmo dia
- **Erros técnicos achados no ar:** parede de alvenaria com 1.200 a 1.500 kg/m² (são cerca de 180),
  cobrimento de 7 cm no radier (a NBR 6118 pede 3), sondagem a R$ 1.500, parede dupla com 66 dB
  "de campo" (são 60 a 64 em laboratório) e isolamento que a NBR 15575 não exige dentro da casa. Sete artigos corrigidos no ar em 23/12; o peso
  antigo só resta em radier, comparativa de fundação, parede e laje, que esperam o texto novo
- Carrossel 28 novo, legenda do vídeo 14 corrigida e quatro links do site que dão 404
- `vault-validate.mjs`: link para artigo publicado que também tem revisão em `drafts/` vale para o
  publicado, em vez de acusar ambiguidade

## 2026-12-23: carrosséis e vídeos do LinkedIn refeitos

- O Bruno reprovou o molde único. Os quatro carrosséis e os 14 vídeos de gráfico ainda não
  publicados foram refeitos, cada um com uma ideia visual própria e a mesma identidade
- `graficos/fontes/` ganhou `paginas.mjs` (parte fixa), `cena3d.mjs` (maquete 3D na placa de
  vídeo), `acervo3d.mjs`, `fluido.mjs` e um exportador novo em `video.mjs`. `carrossel.mjs` e
  `pecas.mjs` ficaram só para o 03 e o 04, já publicados
- O formato passa a ser em pé, 1080x1350, na maioria das peças. Regra em [[2026-12-regra-de-conteudo]]

## 2026-12-14: gráficos animados e carrossel do LinkedIn

- `40-content/linkedin/2026-12-a-2027-02/graficos/fontes/` passou a gerar as peças de dado
  do LinkedIn a partir do código: `base.mjs` (vídeo MP4, GIF e PNG), `pecas.mjs` (barras,
  linhas e colunas) e `carrossel.mjs` (PDF)
- Formato aprovado pelo Bruno: 1920x1080, limpo, com movimento, primeiro quadro completo
  para servir de capa. O formato vertical 1080x1350 continua só para foto
- `app/sitemap.ts` só é refeito no deploy: publicar pelo CLI exige um deploy depois para o
  artigo entrar no sitemap
- Estado do lote em [[handoff-2026-12-14-conteudo-dez-fev]]

## 2026-09-16 — Calibragem narrativa do LinkedIn v1.4

- Feedback real da pauta `0197a729` virou regra no prompt locked, com autorização
  explícita: uma linha causal por post, sem reiniciar o tema em cada parágrafo
- CTA passou a continuar a decisão já construída no corpo; testes humanos de
  permutação e ponte foram incorporados ao `/conteudo` e `/linkedin`
- `check-linkedin.mjs` bloqueia as fórmulas “não veio apenas de...” e “há um
  detalhe que muda...”, e declara que saída verde não valida continuidade

## 2026-08-27 — Gate documental fail-closed

- `vault-validate.mjs` passou a rejeitar configuração inválida e flags
  desconhecidas, validar uma nota com `--single` e resolver wikilinks/anchors
- A ordem canônica voltou a ser carregada do Obsidian Linter; o JSON inválido
  que produzia falso verde foi corrigido
- Pendências operacionais foram consolidadas nos hubs, com MOC apenas como
  ponteiro/query; sprint histórica foi reduzida ao estado vigente
- Links legados de materiais, apresentação e conhecimento foram reconciliados
  com os índices atuais

## 2026-08-07 — Quadro observável e aprendizado editorial

- Migrations 021–023: view leve, mutações atômicas, heartbeat do worker,
  snapshots agregados de 28 dias e correção UTF-8 da taxonomia
- Visão Geral virou agenda; filtros persistem na URL e a listagem pagina 18 cards
- Analytics do admin foi excluído e o ciclo de recomendações permanece humano
- Verificador transacional cobre o schema 012–023; CI cobre código e build
- Documentação reconciliada em [[quadro-conteudo]], [[workflow-conteudo]] e
  [[analytics-methodology]]


## 2026-05-21 — Vault criado e populado

**Migração inicial** de fontes fragmentadas para single source of truth:

- Memória Claude (`~/.claude/projects/.../memory/`) → `10-memory/` (5 arquivos)
- Contexto (`.claude/context/`) → `20-context/` (6 arquivos)
- Prompts (`.claude/prompts/`) → `30-prompts/` (9 arquivos, sanitizados)
- Conteúdo blog publicado (`Docs/Conteúdo/publicados/blog/`) → `40-content/blog/publicados/` (35 artigos)
- Brand (`Docs/brand/GUIA-DESIGN-BERKAHN.md`) → `50-brand/guia-design-berkahn.md`
- Arquitetura (`Docs/site/`, `Docs/integracoes/`) → `60-arquitetura/`
- Adicionado: 4 Bases, 5 Templater templates, Linter config, index.md, CLAUDE.md vault-level
- Hooks: estendido session-start.ts, validate-write.ts, registrado dream Stop hook (planejado)

**Decisões estruturais**:
- Estrutura Johnny-Decimal-lite (12 pastas, 2 níveis máx)
- Frontmatter flat com `ai_summary` obrigatório
- Tag taxonomy 5 raízes em inglês (#domain/, #project/, #status/, #ai/, #source/)
- Naming kebab-case lowercase
- Acesso via filesystem + obsidian-cli (sem MCP)

**Segurança**:
- Supabase service_role key rotacionada e sanitizada
- 2 GitHub PATs revogados
- gitleaks pre-commit hook ativo
- `.gitleaks.toml` allowlist para placeholders

**Bug fix cross-project**:
- Removido `Brada/HubSpot` e `Brada/Meetings/atas` de `additionalDirectories` no `~/.claude/settings.json` global

## 2026-10-21 — Sessão de conteúdo, calendário e Perfil no Google

- Relatórios de agosto a outubro, diagnóstico da queda de tráfego e reedição de rascunhos (notas em `40-content/auditorias-seo/`).
- Prompt `blog-criacao` v1.1 (público médio e grande porte, sem claims de obra entregue).
- 4 artigos publicados e 33 revisados em linguagem de oferta; LinkedIn com a mesma data do blog.
- Guia e estado do Perfil da Empresa no Google em [[google-perfil-empresa]].
