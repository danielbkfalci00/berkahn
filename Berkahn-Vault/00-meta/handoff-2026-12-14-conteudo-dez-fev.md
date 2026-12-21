---
tipo: meta
criado: 2026-12-14
atualizado: 2026-12-21
tags:
  - project/blog
  - project/linkedin
  - status/active
ai_summary: "Handoff de 14/12/2026 do lote de conteúdo de dezembro a fevereiro: 23 posts de LinkedIn escritos, 4 artigos atualizados no ar, 9 gráficos horizontais animados, 6 dos 10 artigos novos publicados e 4 esperando conferência ou decisão, 4 decisões do Bruno e um bloqueio de vínculo no card de steel frame contra alvenaria."
status: active
projeto: blog
---

# Handoff 2026-12-14: conteúdo de dezembro a fevereiro

> [!warning] Datas substituídas em 21/12/2026
> O calendário que vale é `40-content/linkedin/2026-12-a-2027-02/calendario.md`: 3 posts por semana, com institucionais. A tabela, o "Por onde começar" e as datas abaixo ficam como histórico. Pautas, bloqueios e revalidações continuam valendo.

> [!tip] Por onde começar
> 1. **23/12, post 19 (revenda):** falta a foto de casa pronta. O Bruno gera no Codex com `prompts/casa-steel-frame-valoriza-revenda.prompt.txt`. Quando sair, escolher a melhor, conferir o recorte 1080x1350 e entregar com o texto `19-2027-03-08.txt`. O banco foi revisto e não tem foto que sirva.
> 2. **28/12 e 30/12, posts 05 e 06:** em 14/12 o 05 passou para o CUB R1-A de novembro (R$ 3.270,32, cerca de R$ 981 mil para 300 m²) e o Focus do 06 seguia em 13%. Falta: R1-A no PDF oficial, patch do artigo 05 (`notas/05.md`), Focus de 21 e 28/12 e INCC-M de dezembro.
> 3. **Feito em 14/12:** artigos 07 e 08 conferidos e publicados (ver Feito). Faltam os artigos 17 e 22, e o vídeo do gráfico 08 refeito precisa ser reenviado ao Bruno.
> 4. **11/01, post 09:** fazer a arte do carrossel.

## Situação em 14/12/2026, fim do dia

| Post | Data | Situação |
|---|---|---|
| 01 construtora | 13/12 | sem confirmação de que saiu |
| 02 litoral | 16/12 | **agendado pelo Bruno** |
| 04 telhado | 18/12 | **agendado pelo Bruno** |
| 03 cronograma | 21/12 | carrossel aprovado e entregue, falta ele agendar |
| 19 revenda | 23/12 | texto pronto, falta a foto |
| 05 alto padrão | 28/12 | texto atualizado com o CUB de novembro em 14/12, **reenviar ao Bruno** |
| 06 vale a pena em 2027 | 30/12 | texto e vídeo entregues, conferir Focus e INCC-M antes |

Agendamento confirmado no chat, sem URL. Os cards só recebem data de publicação depois que o post sair.

Ler antes de continuar. Hubs: [[blog]] · [[linkedin]] · [[seo-aeo]]. Regras: [[copy-sem-travessao]] · [[workflow-conteudo]] · [[quadro-conteudo]].

## O que o Bruno pediu

- Dois posts de LinkedIn por semana até 28/02/2027, com parte deles em gráfico e dado (pedido dos sócios). As demais capas seguem com foto de obra ou casa.
- Blog pode ser publicado todo de uma vez. O LinkedIn é agendado por ele, à mão.
- Fotos são geradas por ele no Codex. As 50 das capas novas ficaram prontas em 14/12.
- Gráficos do LinkedIn: horizontais, limpos, minimalistas e com movimento. Ele reprovou o formato vertical com letra pequena e a capa em branco.

## Onde está tudo

- Worktree: `.worktrees/conteudo-dez`, tudo mergeado até o PR #168. Para seguir, criar branch nova a partir de `origin/main`. Tem `.env.local` e `node_modules` (junction para `.worktrees/feedback-triage/node_modules`; não apagar aquela worktree antes desta).
- Pacote: `Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/`
  - `NN-<data>.txt`: texto de cada post
  - `NN-carrossel.md`: roteiro dos slides de 03, 09 e 17
  - `graficos/`: MP4, GIF e PNG horizontais (1920x1080) de 04, 06, 08, 12, 14, 16, 18, 20 e 22; geradores em `graficos/fontes/`, rodar da raiz da worktree. Motor em `base.mjs`, peças (barras, linhas, colunas) em `pecas.mjs`. Carrossel em PDF: `carrossel.mjs` é o motor e `03.mjs` o modelo; sai `<nome>.pdf` e um PNG por slide
  - `capas/`: foto escolhida de cada artigo novo, `<slug>-blog.jpg` e `<slug>-linkedin.jpg`. As outras 4 variações de cada um estão só no checkout principal, em `Docs/banco-imagens/capas-blog/2026-12-codex/`, com `INDEX.md`
  - `dados/<slug>.json`: payload do `produzir`
  - `notas/NN.md`: fontes e pendências de cada post
  - `prompts/` e [[PROMPT-CODEX]]: capas dos 10 artigos novos e a foto do post 19
  - [[pendencias-verificadores]] e [[dados-desempenho-dez-2026]]
- Drafts: `Berkahn-Vault/40-content/blog/drafts/`.
- O checkout principal está em `codex/admin-performance-mobile`, antigo e com mais de 260 arquivos não commitados. Não mergear essa branch nem limpar a pasta. `secrets/` (GA4 e GSC) só existe lá, então scripts de analytics rodam com cwd nele.

## Feito

- PR #164 mergeado em 14/12 por ordem do Bruno (`c080fd7`): capas de 6 artigos que davam 404. As 6 respondem 200 em produção.
- PRs #165 a #168 mergeados em 14/12: pacote de conteúdo, capas dos 10 artigos, gráficos animados, registro dos 6 artigos publicados e carrossel 03.
- Publicados em 14/12: `contrato-obra-art-rrt-cronograma`, `laje-seca-steel-frame`, `iptu-2027-sao-paulo-casa-nova`, `selic-2027-financiamento-construcao`, `obra-epoca-de-chuva-steel-frame`, `ampliacao-vertical-steel-frame-sobre-laje`. Todos no sitemap.
- Atualizados e no ar: `cronograma-obra-steel-frame`, `telhado-steel-frame-tipos-custo-m2`, `construir-em-2027-vale-a-pena`, `orcamento-obra-steel-frame`.
- Os 23 posts passaram no `check-linkedin` e no `check-lote-linkedin`.
- Entregues ao Bruno no chat: textos 01 a 06, os 9 vídeos de gráfico e o PDF do carrossel 03. **Faltam entregar os textos 07 a 23 e as fotos.** O 19 vai antes, por causa de 23/12.
- O Bruno agendou o vídeo do telhado sem apontar problema. Os outros vídeos e o PDF não foram testados por nós no LinkedIn. Subir o MP4: o GIF horizontal deixa um rastro leve.

- Em 14/12, à tarde, os artigos 07 e 08 foram publicados depois de conferidos na fonte. Ambos respondem 200.
  - **08:** o artigo chamava de INCC-M a série 192 do BC, que é o INCC-DI. Passou para a SGS 7456 (INCC-M): acumulado de 23,8% (era 23,7%), base 100 de 109,5, 116,2 e 123,8, e 12 meses de 6,8% (era 6,6%). A série do CUB bate com as notas oficiais do SindusCon-SP: 2024 +4,17%, 2025 +4,14%, 2026 até novembro +5,82%, junho/26 +2,24%. Post e gráfico 08 foram refeitos.
  - **07:** a confiança da FGV estava errada. O ICST caiu 4,9 pontos para 85,8, e 84,9 é o componente de expectativas. "Menor desde junho de 2020" vale só para a tendência dos negócios. Também mudaram: o custo da jornada, de "até 7%" para "de 6% a 7%" (Folha); "médio padrão" para "classe média"; a CBIC, que citou a jornada entre os desafios sem chamar 2027 de desfavorável; e a FAQ da CBS, com a alíquota de referência de 10,5% aprovada pelo Senado em 09/12. Post 07 corrigido.
  - O conteúdo publicado sai do campo `content` do JSON, que pode divergir do `.md`. Comparar os dois antes de produzir.

## Calendário

| # | Data | Artigo | Pauta | Peça | Estado do blog |
|---|---|---|---|---|---|
| 01 | 13/12 | construtora-steel-frame-sao-paulo | fc9db61b-9f82-4ad9-aee8-ec0978966a0b | foto | no ar |
| 02 | 16/12, agendado pelo Bruno | steel-frame-litoral-maresia | 5753baf4-8617-4f25-827f-5bf85743a773 | foto | no ar |
| 03 | 21/12 | cronograma-obra-steel-frame | d13686e3-413a-479e-a2f4-104f1acbcf4c | carrossel | atualizado |
| 04 | 18/12, agendado pelo Bruno | telhado-steel-frame-tipos-custo-m2 | 3f612a4e-47d4-45a8-88cb-567a9a96a217 | gráfico | atualizado |
| 05 | 28/12 | casa-alto-padrao-steel-frame | 543ac6b4-c2fe-48ea-8c98-0c92ed233153 | foto | no ar, patch de números pendente |
| 06 | 30/12 | construir-em-2027-vale-a-pena | e5126d1a-5caf-46aa-9dc9-9cd5d7bb27a0 | gráfico | atualizado |
| 07 | 04/01 | tendencias-construcao-2027 | b443ce0f-70cd-49fa-b182-438c16017270 | foto | publicado em 14/12 |
| 08 | 07/01 | preco-steel-frame-cub-incc-2023-2026 | 5965ee71-4cf0-4eac-95da-6aec8450a3c3 | gráfico | publicado em 14/12 |
| 09 | 11/01 | contrato-obra-art-rrt-cronograma | 0c6e6dc4-6339-4891-b328-317f2e0c58d2 | carrossel | publicado em 14/12 |
| 10 | 14/01 | laje-seca-steel-frame | 51d15b78-68f3-4d80-b587-5dbad8a6c68e | foto | publicado em 14/12 |
| 11 | 18/01 | steel-frame-vantagens-desvantagens | 09e83ca8-d1a5-4bfc-92fa-982d92633588 | foto | no ar, revisão em espera |
| 12 | 21/01 | steel-frame-vs-alvenaria | **sem card, ver bloqueio** | gráfico | no ar, revisão em espera |
| 13 | 25/01 | orcamento-obra-steel-frame | 69c22026-aa4d-4ef0-a75f-2d17319c09a0 | foto | atualizado |
| 14 | 28/01 | steel-frame-esquenta-conforto-termico | 7994d19a-9891-4598-8547-88e385a11c48 | gráfico | no ar, zona climática a conferir |
| 15 | 01/02 | iptu-2027-sao-paulo-casa-nova | 93659929-799d-46f8-95b3-d923e922b360 | foto | publicado em 14/12 |
| 16 | 04/02 | selic-2027-financiamento-construcao | 5db52d60-dc13-43ad-afc1-546afea238c4 | gráfico | publicado em 14/12 |
| 17 | 10/02 | checklist-fiscalizar-obra-steel-frame | 3228a4d7-484b-47c4-a330-7a22c238f78c | carrossel | novo, capa pronta |
| 18 | 12/02 | obra-epoca-de-chuva-steel-frame | a24b9612-3bbd-409e-b7f1-1afcc6ed1ce4 | gráfico | publicado em 14/12 |
| 19 | **23/12** | casa-steel-frame-valoriza-revenda | b2536b68-2de8-4228-930f-f698d814e973 | foto | no ar |
| 20 | 18/02 | acustica-entrepiso-steel-frame | 10139838-a908-48ed-b321-985d9914c18d | gráfico | no ar |
| 21 | 22/02 | ampliacao-vertical-steel-frame-sobre-laje | 1ad3bcc0-7faf-4af8-8d2b-4b6062a09fde | foto | publicado em 14/12 |
| 22 | 25/02 | ence-obrigatoria-etiqueta-eficiencia-casa | 181cfeae-17c8-4a35-9b55-1109f60a5279 | gráfico | novo, capa pronta |
| 23 | 28/02 | vida-util-casa-steel-frame | 239dc13e-9d89-41fb-a908-23683a9e0f96 | foto | no ar |

> [!info] Remanejo de 14/12/2026
> O Bruno agendou o 02 para 16/12 e pediu mais um post em 18/12. O 04 (telhado) saiu de 23/12 para 18/12 e o 19 (revenda) saiu de 15/02 para 23/12. **15/02 ficou vago** e precisa de um tema novo.
> Os 9 gráficos foram refeitos em 1920x1080, com o visual aprovado por ele. O primeiro quadro é o gráfico completo, porque o LinkedIn o usa de capa, e nada importante passa de y=880, onde ficam os controles do player. Para trocar um número, editar `graficos/fontes/NN.mjs` e rodar `node` nele: saem PNG, MP4 e GIF.
> A foto do 19 mostra obra parada com lama, ruim para falar de revenda: trocar por casa pronta antes de 23/12.

> [!warning] O quadro não reflete este calendário
> Conferido em 14/12: só os cards 01 e 02 têm o mesmo texto destes arquivos. De 03 a 23 o texto do LinkedIn no card é o antigo ou está vazio, e várias datas alvo estão velhas. Até sincronizar, **valem os arquivos `.txt` e esta tabela**.

> [!danger] Bloqueio: não publicar o 12 pela pauta 0197a729
> A pauta `0197a729-6339-40f8-a80d-106ab287c08b` está vinculada ao artigo `custo-steel-frame-m2-2026`, não a `steel-frame-vs-alvenaria`. O dry-run passa, mas o `produzir` guardaria a revisão de alvenaria no post errado e o `publicar` trocaria conteúdo e slug do artigo de custo. O post `steel-frame-vs-alvenaria` (`b0cd3293-e8f6-403a-86af-756044a0a2b5`) não tem card. Criar um card próprio, vincular com `--usar-existente` e conferir o `post_id` antes de produzir. O draft se chama `steel-frame-vs-alvenaria-revisao-10-anos.md` para não duplicar o nome do publicado; o slug certo está no JSON.

## Decisões que só o Bruno toma

- [ ] @bruno Post 12 (21/01): topa publicar conta em que o Light Steel Frame sai mais caro que a alvenaria em 10 anos (diferença cai de R$ 75 mil para R$ 55 mil)? As premissas R$ 5.000/m², LSF 6% acima e 30% menos climatização são nossas #pendencia
- [ ] @bruno Post 11 (18/01): confirmar os 7 itens do que a Berkahn não resolve, que são política comercial #pendencia
- [ ] @bruno Post 17 (10/02): o plano de inspeção da obra é serviço prestado de verdade? #pendencia
- [ ] @bruno Post 14 (28/01): pedir a um técnico a zona bioclimática de São Paulo. O artigo no ar diz que passou da 3 para a 2 e isso não foi confirmado. O gráfico agora cita só "zonas 3 a 8 com fachada escura" e não depende dessa resposta; o artigo depende #pendencia

## Próximos passos, em ordem

1. Feito: PR #166 mergeado em 14/12 e as 10 capas respondem 200 em produção.
2. Feito: 09, 10, 15, 16, 18 e 21 publicados em 14/12 com a autorização do Bruno. Antes, foram conferidos na fonte: faixas, trava e isenções do IPTU nas Leis 15.889/2013 e 18.330/2025; Selic, Copom de 09/12 e taxas do crédito imobiliário no Banco Central.
3. Em cada artigo que falta (07, 08, 17 e 22), com a pauta da tabela:
   - `node scripts/conteudo/pauta.mjs capa <id> --canal=blog --arquivo=Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/capas/<slug>-blog.jpg` e o mesmo com `--canal=linkedin` e `<slug>-linkedin.jpg`
   - `node scripts/conteudo/pauta.mjs produzir <id> --arquivo=Berkahn-Vault/40-content/blog/drafts/<slug>.md --dados=Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/dados/<slug>.json` (ele regrava o `cover.webp` local com a mesma foto recomprimida: desfazer com `git checkout` e ficar com o arquivo que já está em produção)
4. `aprovar <id> --canais=blog --confirmar-aprovacao-humana` e `publicar <id>`. O Bruno já autorizou publicar o blog todo, mas o 17 (checklist) espera a resposta dele sobre o plano de inspeção, e o 07, o 08 e o 22 têm fonte a conferir na lista de revalidação. O 09, que o 17 cita, já está no ar.
5. Conferir cada página com HTTP 200 e commitar os `.md` que o CLI move para `publicados/`.
6. Fazer as artes dos carrosséis 09 (11/01) e 17 (10/02), que hoje são só roteiro, com `graficos/fontes/carrossel.mjs` e o 03 (`fontes/03.mjs`) de modelo. Escolher tema para 15/02.
7. Gravar texto, capa e data dos posts 03 a 23 nos cards.
8. Entregar ao Bruno os posts 07 a 23 com as imagens.
9. Pedir indexação no Search Console dos 4 atualizados e dos 6 novos já no ar; dos outros 4, depois de publicar. É tarefa do Bruno.
10. Depois de 16, 18 e 21/12, confirmar com o Bruno o que saiu e registrar data e URL nos cards 02, 04 e 03.

## Revalidar antes de cada data

- 28/12 e 25/01: CUB R1-A de novembro na tabela oficial do SindusCon-SP. O valor de outubro veio do Portal Dori. O patch do artigo de alto padrão está em `notas/05.md`.
- 30/12: Focus de 21 e 28/12 e INCC-M de dezembro. Atualizar texto, artigo e gráfico 06 juntos.
- Janeiro: quando sair o edital do IPTU 2027, atualizar datas e a FAQ "Quando chega o IPTU 2027?" no artigo 15.
- 28/01: conferir no texto final da NBR 15575-4 o limite de 2,50 usado no gráfico 14, lido na minuta de 2021.
- 04/01: fontes conferidas em 14/12 (ver Feito). Ainda falta decidir o 301 de `tendencias-construcao-modular-2025` e o destino da pauta `97c76168`.
- 07/01: série do CUB conferida em 14/12. Se o CUB de dezembro sair antes de 07/01, atualizar artigo, post e gráfico 08.
- 04/02: Selic, Focus e SGS 20774 depois do Copom de 27/01. Refazer o gráfico 16, que vai até 11/12, e atualizar o artigo 16, que já está no ar.
- 25/02: título da pauta 22 no quadro diz 2028, e a escala da etiqueta precisa da INI-R vigente.
- 28/02: o artigo de vida útil ainda cita 4 e 8 anos sem confirmação na NBR 15575. O post já saiu sem esses números.

## SEO, para depois

- Desempenho de 10/11 a 07/12: 1.162 cliques (+43%), 69,7 mil impressões (+68%), CTR 1,67%, posição 5,5; WhatsApp 22 (eram 14) e formulários 7 (eram 4).
- Títulos com CTR fraco ainda sem revisão: `quanto-custa-projeto-casa`, `entrada-financiamento-construcao`, `steel-frame-vs-alvenaria`.
- Uma URL com UTM foi indexada. Em 14/12 o canonical dessa página já apontava para a URL limpa, então basta acompanhar no GSC.
- Pôr em `steel-frame-laje-de-concreto` um link para `laje-seca-steel-frame` (publicado em 14/12).

## Fora deste lote

- `app/sitemap.ts` só é refeito no deploy. Artigo publicado pelo CLI entra no sitemap no deploy seguinte.
- Segurança: `app/admin/documentacoes/[slug]/raw/route.ts` serve HTML sem CSP `sandbox`. Não corrigido.
- As capas do Codex de novembro (83 MB) só existem no checkout principal, sem versionamento: `Docs/banco-imagens/capas-blog/2026-11-codex/`. As originais de dezembro estão na mesma situação.

## Regras que não mudam

- Desde 21/12/2026 há uma obra em andamento com fotos: pode dizer "nesta obra", nunca volume nem histórico de entregas. Não citar Residencial Bandeira nem Vila Juquehy.
- Público de 200 m² ou mais, ticket de R$ 500 mil a 2 milhões.
- Sem travessão em copy. `30-prompts/` é travado.
- O CLI exige UUID completo, e `read_time` no JSON tem de ser número.
