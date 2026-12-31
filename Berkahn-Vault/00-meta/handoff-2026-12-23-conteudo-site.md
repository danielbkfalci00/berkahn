---
tipo: meta
criado: 2026-12-23
atualizado: 2026-12-31
tags:
  - project/blog
  - project/linkedin
  - project/site
  - status/active
ai_summary: "Handoff vivo do conteúdo (blog, LinkedIn, vídeos, imagens) e dos ajustes de site ligados a ele. Diz onde o trabalho parou, o que o Claude faz a seguir, o que espera o Bruno e o que tem data. Atualizado a cada entrega; ler primeiro ao abrir sessão nova."
status: active
projeto: blog
---

# Handoff: conteúdo e site

> [!tip] Para retomar em outra sessão
> Abrir a sessão em `.worktrees/conteudo-dez` e mandar: "Leia `Berkahn-Vault/00-meta/handoff-2026-12-23-conteudo-site.md` e continue pela seção Agora". Criar branch nova a partir de `origin/main` antes de editar, porque cada PR mergeado encerra a branch dele. As datas dos posts estão no [[calendario]] da pasta `40-content/linkedin/2026-12-a-2027-02/`.

> [!info] Como manter
> Toda entrega terminada muda esta nota no mesmo commit: sai de "Agora" ou do backlog, entra em "Feito" com a data e o PR, e a pendência que sobrar vai para a lista de quem resolve. Pendência fica só aqui, sem cópia no calendário nem nos hubs.

## Agora

Situação em 30/12/2026, com o PR 175 no ar (fotos de março e frases do site): nada pela metade do lado do Claude. Os 27 posts passaram no verificador, um a um e em conjunto, e os 15 links do blog respondem 200.

| O quê | Onde está | Próximo passo |
|---|---|---|
| LinkedIn de 31/12 a 26/02 | 27 posts em `entrega-linkedin/`, uma pasta por post com texto e mídia, e na [página privada](https://claude.ai/artifact/7iQSideZ5iqpPe9sp2aJPt) | Bruno publica. Em 31/12 ele disse que nada tinha saído ainda; os três primeiros passam para 31/12, 01/01 e 02/01, e de 04/01 em diante segue o calendário |
| Blog | tudo no ar, erratas aplicadas | indexação dos 15 links pedida pelo Bruno em 28/12; ver no Search Console em janeiro |
| Próxima tarefa do Claude | nada antes de 11/01 sem o Bruno | Arquitecasa e CUB de dezembro, ver "Com data" |
| Março | 14 posts com texto; faltam as gravações do I13, I14 e I15 e um nome real para o I12 | montar o pacote de março no fim de fevereiro, com os números novos |

## Com data

| Data | O que fazer | Quem |
|---|---|---|
| 11/01 | Arquitecasa e CUB de dezembro: ver se mudam o post de 29/01 e o artigo de custo | Claude |
| 28/01 | Copom de 27/01: atualizar o vídeo do post de 15/02 (`fontes/16.mjs`), que hoje mostra a Selic até dezembro | Claude |
| início de março | Decisão do STF sobre a CBS antes do post 28; CUB de fevereiro no 08; CUB e FipeZAP no artigo de loja | Claude |
| 21/03 | Teto do SFH antes do post 30 | Claude |
| 29/03 | Balanço do trimestre com `/performance` | Claude |

## Espera o Bruno

- [ ] @bruno Agendar os 27 posts #pendencia
- [ ] @bruno Passar ao engenheiro as perguntas abaixo. Os artigos foram ao ar sem as frases que não tinham fonte (carga três a quatro vezes menor e ordem de preço das lajes) #pendencia
- [ ] @bruno Foto real de Limeira para o post de 03/02 (hoje sai com a maquete do lote 1); gravar V1 até 04/01 e V3 quando der #pendencia
- [ ] @bruno Rodar o lote 4 no Codex para os três carrosséis novos #pendencia
- [x] @bruno Merge do PR 175, feito em 30/12/2026; site no ar conferido #pendencia
- [x] @bruno `/empresa`: "+23 projetos" e "+85 mil m²" são reais, confirmado pelo Bruno em 28/12/2026. São da trajetória dos fundadores, manter esse rótulo. #pendencia
- [x] @bruno Frases sem fonte, trocadas em 28/12/2026 com o ok do Bruno, no PR 175: "Certificação ABNT" virou "Projeto conforme as normas ABNT" em `/orcamento`; "90% menos água" virou "Obra seca" na apresentação (slide `SlideGlobalLeaders` está desligado, não aparecia; se for religado, "90% menos resíduos" também está sem fonte); saíram os prazos fixos do FAQ (150 m² em 4 a 6 meses, comercial em 3 a 5) #pendencia
- [ ] @bruno Contador ler `reforma-tributaria-empreitada-incorporacao` antes do post 28 #pendencia
- [ ] @bruno Dois rascunhos antigos fora do plano, manutenção da casa e TV na parede: revisar e publicar? #pendencia
- [ ] @bruno Card vazio "Laje em steel frame: seca, mista ou steel deck", criado em 25/12 por engano: pode arquivar no admin #pendencia

### Outras frentes, fora do conteúdo

- PR 161, aberto desde 27/11, só traz o handoff do CRM Kanban. As pendências de lá (testar edição e arraste no admin publicado, Kanban no celular, "Secure password change" no Supabase) estão nesse arquivo. Falta o Bruno dizer se pode mergear.
- `codex/admin-performance-mobile`, no checkout principal, tem centenas de arquivos não commitados. Decisão do Bruno; não mexer nem mergear.
- As pastas `.worktrees/lsf-galeria` e `.worktrees/portfolio-numeros` já foram mergeadas (PRs 171 a 173) e estão limpas. Podem sair com `git worktree remove`, com o ok do Bruno. Antes, soltar o `node_modules` com `cmd /c rmdir node_modules`: ele é um atalho para `.worktrees/feedback-triage`, e apagar por dentro estraga a pasta de destino.

## Perguntas ao engenheiro

Servem aos artigos de radier, comparativa de fundação e laje.

1. A casa leva de três a quatro vezes menos carga ao solo, somando piso, cobertura e uso, também com laje mista ou steel deck?
2. A tabela de terreno e fundação está correta, inclusive estacas com água perto da superfície?
3. A NBR 16970-3 publicada mantém 15 mm e 1 mm/m de tolerância? O texto se apoia no projeto de 2021.
4. Pino de pólvora serve só para posicionar, e hold-down vai só nas pontas dos painéis que resistem ao vento?
5. Contrapiso de 3 a 5 cm com tela sobre OSB ou painel serve para porcelanato e banheiro impermeabilizado?
6. Instalado, o steel deck é mesmo o mais caro e a laje seca a mais barata? Pelos números do artigo, painel mais contrapiso dá R$ 255,51 e o steel deck, R$ 243,25. Sem confirmação, a frase sai.
7. A NBR 14762:2010 ainda é a edição vigente?

## Backlog do Claude, em ordem

1. Editor dos vídeos institucionais pronto (`graficos/fontes/institucional.mjs`, uso na seção "Como montar" do roteiro). Testado com clipes sintéticos; falta um teste com gravação real de celular antes do V1.
2. Site: tirar ou ajustar o que o Bruno responder sobre `/empresa` e as frases sem fonte. Código morto com frases antigas, sem uso em página: `StatsCounter.tsx`, `AboutInstitucional.tsx`, `AboutBigNumbers.tsx`, `InfograficoLSF.tsx` e `GALLERY_IMAGES` em `lib/lsf-data.ts`.
3. Quando cada lote de imagem chegar: olhar uma a uma, escolher, recortar, montar e mostrar.
4. Arte dos três carrosséis novos, depois do lote 4. Texto e roteiro prontos: [[carrossel-parede-por-comodo]], [[carrossel-radier-em-etapas]] e [[carrossel-calendario-manutencao]].
5. Oito vídeos propostos para abril, depois do lote 5 e do ok do Bruno para o tema.
6. Cards do admin: 03, 05, 06, 11 a 14, 19, 20 e 23 guardam texto antigo. Combinar antes de trocar, porque parte já foi publicada entre setembro e novembro.

## Feito

| Data | Entrega | Onde |
|---|---|---|
| 28/12 | Indexação dos 15 links do blog pedida pelo Bruno. | Search Console |
| 28/12 | Site com um número só por assunto: garantia estrutural de 5 anos, obra até 50% mais rápida, vida útil de projeto de 50 anos, vento pela NBR 6123, custo de 18% a 50% acima da alvenaria. Saíram "100% satisfação", "zero entulho" e ">99% menos água" | PR 175, no ar em 30/12 |
| 28/12 | Focus conferido: 12,75% de 18/12 até o último dado, de 24/12. Post, vídeo e artigo de 30/12 ficam como estão | API do Banco Central |
| 28/12 | Fotos dos posts de 08/03 e 25/03 recortadas do lote 1 | `capas/li-19-*`, `capas/li-31-*` |
| 27/12 | Errata no ar no artigo de custo de 2026: 58 dias úteis calculados, sem acabamento | `dados/errata-custo-2026-dias-uteis.json` |
| 27/12 | Terceiro sócio resolvido pela decisão de outubro: Gabriel Vidal saiu, Fábio Carvalho entrou como Diretor de Projetos ([[handoff-2026-10-27-claude-code]]). Textos do I9 e dos roteiros corrigidos | `I9-reserva.txt`, `roteiros-videos-institucionais.md` |
| 26/12 | Lote 1: 20 imagens olhadas, oito trocadas nos posts de 04/01, 18/01, 01/02, 03/02, 05/02, 17/02, 19/02 e 22/02 | `capas/li-*-linkedin.jpg` |
| 26/12 | Errata no ar: dias úteis no cronograma e ENCE de 2040 em municípios acima de 50 mil habitantes | `dados/errata-dias-uteis-ence.json` |
| 25/12 | PRs 170, 171, 172 e 173 na `main`, site publicado e sitemap com os três artigos novos | `main` |
| 25/12 | Nove artigos publicados e três corrigidos, com cópia do texto anterior em `scripts/.cache/backup/` | blog, no ar |
| 25/12 | Post 12, vídeo e artigo com 23% de economia (ENCAC) no lugar de 30%; a diferença em dez anos vai a R$ 61 mil | `12-2027-01-22.txt` |
| 25/12 | Calendário refeito e pacote de 27 posts | [[calendario]] |
| 24/12 | Portfólio sem números de obra, anos e satisfação, e sem os projetos fictícios no código. Visto no navegador, revisado por outro agente | PR 173 |
| 24/12 | Post 06 com INCC-M de dezembro e Focus de 18/12, texto e vídeo | `06-2026-12-30.txt`, `graficos/06-construir-em-2027-vale-a-pena.mp4` |
| 24/12 | ENCE, checklist, vantagens e loja conferidos com a fonte. Loja: 38 dias úteis eram tratados como corridos e a conta de aluguel mudou | `dados/` e `blog/drafts/` |
| 24/12 | Editor dos vídeos institucionais: corte 4:5, legenda, tarja, marca no fim e volume de rede social | `graficos/fontes/institucional.mjs` |
| 24/12 | Radier, comparativa de fundação e laje conferidos com a fonte, seis correções | `dados/` e `blog/drafts/` |
| 24/12 | Roteiro e texto de três carrosséis | `carrossel-*.md` |
| 23/12 | Galeria do `/lsf` com título "O que dá para construir" e sem metragens. Checks passando; não vista no navegador, porque a prévia da Vercel pede outra conta | PR 172 |
| 23/12 | Vídeo do I6 com fotos reais, 20 s, plano B de 27/01. Se a obra for filmada até 22/01, o vídeo gravado entra no lugar | PR 170, `graficos/I6-mostrar-o-sistema.mp4` |
| 23/12 | Seis artigos corrigidos ou refeitos no ar: três da CBS, projeto, entrada e parede | PR 170 |
| 23/12 | Errata em sete artigos no ar (peso da alvenaria, links 404, uma data da CBS) | PR 170, `dados/errata-2026-12-23.json` |
| 23/12 | Mapa de imagens: 274 prompts em 8 lotes | PR 170, `Docs/banco-imagens/2026-12-lote-geral/LEIA.md` |
| 23/12 | 14 vídeos de gráfico e 5 carrosséis | PR 170, `graficos/` |
| 21 a 22/12 | Calendário de 44 posts até 31/03 e os textos, menos o I12 | PR 170 |
| 14/12 e antes | Seis artigos novos, dois publicados à tarde, capas | [[handoff-2026-12-14-conteudo-dez-fev]] |

## Como o trabalho funciona

- **Pasta:** `.worktrees/conteudo-dez`, uma branch nova por entrega, a partir de `origin/main`. Commit e push nela estão liberados; o merge é do Bruno. Mudança de código do site vai em branch própria a partir de `origin/main`.
- **Não tocar:** o checkout principal está em `codex/admin-performance-mobile`, com mais de 260 arquivos não commitados. `secrets/` (GA4 e GSC) só existe lá. O `node_modules` daqui é um atalho para `.worktrees/feedback-triage`, então aquela pasta não pode ser apagada.
- **Publicar artigo:** só com "Aprovo" do Bruno para aquele texto. `node --env-file=.env.local scripts/conteudo/pauta.mjs aprovar <id> --canais=blog --confirmar-aprovacao-humana --expected-updated-at=<iso>` e depois `publicar <id> --expected-updated-at=<iso>`. O comando regrava a capa local: desfazer com `git checkout`. O site leva 60 s para mostrar. O CLI pede o UUID completo.
- **Não publicar** a comparação com alvenaria pela pauta `0197a729`, que é do artigo de custo.
- **Corrigir artigo no ar:** montar o JSON em `dados/`, rodar `node --env-file=.env.local scripts/conteudo/errata.mjs <nome-do-arquivo.json>` (só o nome, sem caminho) e, com o ok do Bruno, repetir com `--aplicar`. A página troca depois de uma visita e uns 15 s. O texto anterior fica em `scripts/.cache/backup/`.
- **Refazer o pacote do LinkedIn:** `node scripts/.cache/pacote.cjs` apaga e recria `entrega-linkedin/`; depois copiar `scripts/.cache/links-do-blog.txt` para dentro. Pacote, scripts de `.cache` e fonte da página privada (`scripts/.cache/pagina/`) ficam fora do git: só existem nesta pasta.
- **Vídeos e carrosséis:** um gerador por peça em `graficos/fontes/NN.mjs`, um por vez, de 10 a 15 minutos cada vídeo.
- **Verificar:** `check-linkedin.mjs` e `check-lote-linkedin.mjs` nos textos, `vault-validate.mjs` nas notas.
- **Regras de conteúdo:** público de 200 m² ou mais; sem travessão, aforismo nem cara de ChatGPT; post de marca fala da empresa e não descreve a foto; imagem gerada nunca entra como obra ou projeto da Berkahn; sem volume nem histórico de entregas. `30-prompts/` é travado.

Relacionado: [[blog]] · [[linkedin]] · [[site]] · [[2026-12-regra-de-conteudo]] · [[berkahn-brand]]
