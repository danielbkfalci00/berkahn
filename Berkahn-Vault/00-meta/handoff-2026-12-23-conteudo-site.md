---
tipo: meta
criado: 2026-12-23
atualizado: 2026-12-24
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
> Abrir a sessão em `.worktrees/conteudo-dez`, ler esta nota e seguir pela seção "Agora". As datas dos posts estão no [[calendario]] da pasta `40-content/linkedin/2026-12-a-2027-02/`.

> [!info] Como manter
> Toda entrega terminada muda esta nota no mesmo commit: sai de "Agora" ou do backlog, entra em "Feito" com a data e o PR, e a pendência que sobrar vai para a lista de quem resolve. Pendência fica só aqui, sem cópia no calendário nem nos hubs.

## Agora

| O quê | Onde parou | Próximo passo |
|---|---|---|
| Artigo de fogo | correção escrita e testada em 23/12, na página de aprovação | com o "Aprovo", rodar `node --env-file=.env.local scripts/conteudo/errata.mjs errata-fogo.json --aplicar`, conferir no ar e sincronizar o `.md` em `blog/publicados/` |
| Artigo "construir em 2027" | INCC-M de dezembro (6,78%) e Focus de 18/12 (12,75%) prontos em `dados/errata-indices-dezembro.json`, testados sem gravar | conferir o Focus de 28/12 e, com o "Aprovo", aplicar com o mesmo script antes do post de 30/12 |
| Artigo de vida útil | uma frase chama a junta (4 anos) de componente mais curto, mas a pintura interna tem 3. Correção em `dados/errata-vida-util.json`, testada sem gravar | com o "Aprovo", aplicar |
| Rascunhos de loja e vantagens | corrigidos em 24/12 no `.md` e no JSON; o admin ainda guarda a versão anterior | antes de aprovar, refazer `pauta.mjs produzir` nos dois |
| Imagens do Codex | 274 prompts prontos em 8 lotes | esperar o Bruno avisar que um lote terminou |

## Com data

| Data | O que fazer | Quem |
|---|---|---|
| 28/12 | Post 05, foto. O lote 1 traz duas opções novas | Bruno agenda |
| 29/12 | Post I2, falta a foto dos sócios ou de Limeira | Bruno |
| 29/12 | Conferir o Focus de 28/12. O INCC-M de dezembro já entrou no texto e no vídeo do 06; o Focus só aparece no texto e no artigo | Claude |
| 30/12 | Post 06 | Bruno agenda |
| 02/01 | Gravar o V1, para o I3 de 06/01 | Bruno |
| 11/01 | Conferir índice Arquitecasa e CUB de dezembro e publicar o artigo de custo 2027, pauta `0197a729`, já aprovado. Se mudarem, refazer `produzir` e `aprovar` | Claude |
| 18/01 | Radier e comparativa de fundação | Bruno aprova, Claude publica |
| 22/01 | Post 12, só com as premissas aprovadas. Mesmo prazo para gravar a obra | Bruno |
| 25/01 | Checklist, serve ao post 17 de 10/02 | Bruno aprova, Claude publica |
| 28/01 | Selic depois do Copom de 27/01: refazer o 16 (`fontes/16.mjs`) e atualizar o artigo | Claude |
| 08/02 | Artigo da laje | Bruno aprova, Claude publica |
| 15/02 | Artigo de vantagens | Bruno aprova, Claude publica |
| 22/02 | Artigo da ENCE, serve ao post 22 de 01/03 | Bruno aprova, Claude publica |
| início de março | Decisão do Plenário do STF sobre a CBS, antes do post 28 de 15/03. CUB e FipeZAP no artigo de loja. CUB de fevereiro no 08 | Claude |
| 21/03 | Conferir o teto do SFH antes do post 30 | Claude |
| 29/03 | Balanço do trimestre com `/performance`, decide abril | Claude |

## Espera o Bruno

**Aprovar textos** (página privada: https://claude.ai/artifact/DVfxjqKAHqLVG2PuPNBVFr)

- [ ] @bruno Radier, comparativa de fundação e laje: conferidos com a fonte em 24/12. Antes do "Aprovo", passar a um engenheiro as sete perguntas da seção "Perguntas ao engenheiro" #pendencia
- [ ] @bruno Vantagens, pauta `09e83ca8`: confirmar os 7 itens do que a Berkahn não resolve, que são política comercial (post 11, 18/01) #pendencia
- [ ] @bruno Loja, pauta `a66a5dba`: não aprovar ainda. Falta a fonte dos "35 a 47 dias" de shopping, publicar antes a edição 2027 do custo e atualizar CUB e FipeZAP em março #pendencia
- [ ] @bruno Checklist, pauta `3228a4d7`: o plano de inspeção é serviço prestado de verdade? #pendencia
- [ ] @bruno ENCE, pauta `181cfeae`: conferido com a resolução em 24/12, pronto #pendencia
- [ ] @bruno Laje e comparativa de fundação: autorizar a criação dos dois cards no admin #pendencia
- [ ] @bruno Artigo de fogo: o texto no ar diz que o aço mantém 100% da resistência até 400 °C, o que vale para perfil grosso e não para o perfil fino (65%). A correção está na página, antes e depois #pendencia

**Decidir**

- [ ] @bruno Garantia: o site mostra "150+ anos de garantia" (`lib/lsf-data.ts:193`) e a FAQ diz 5 anos. Sugestão: "50 anos de vida útil de projeto" #pendencia
- [ ] @bruno Post 12 (22/01): os 30% de climatização e os 6% de obra não têm fonte. Uma simulação para São Paulo achou 23% (ENCAC). Sugestão: usar 23%, dizer que os 6% são hipótese nossa e publicar antes a revisão do artigo, porque a página no ar diz o contrário do post #pendencia
- [ ] @bruno Portfólio: "Construímos histórias" e "nossa unidade industrial" ficaram na página. Confirmar ou trocar #pendencia
- [ ] @bruno Resto do site: home, `/residencial`, `/orcamento`, `/apresentacao-executiva`, PDF institucional e `llms.txt` têm frases que se contradizem ou que só você pode confirmar. Decidir se a limpeza é feita também aí, num PR único #pendencia
- [ ] @bruno Empresa: `/empresa` mostra "+23 projetos" e "+85 mil m²" da trajetória dos fundadores. Confirmar #pendencia
- [ ] @bruno Merge dos PRs 170 (conteúdo), 171 (peso e promessa de reforço no site), 172 (galeria do `/lsf`) e 173 (números do portfólio) #pendencia

**Mandar material**

- [ ] @bruno Rodar os lotes de imagem no Codex, começando pelo `LOTE-1.md` de `Docs/banco-imagens/2026-12-lote-geral/`. Inclui as fotos dos posts 19 (até 22/02) e 31 (até 18/03) #pendencia
- [ ] @bruno Foto dos sócios ou de Limeira para I2 (29/12) e I5 (20/01) #pendencia
- [ ] @bruno Gravar V1 até 02/01, a obra até 22/01, V3 até 10/02 e V4 a V6 até a semana anterior a cada post, com [[roteiros-videos-institucionais]] #pendencia
- [ ] @bruno Autorização de imagem de quem aparece de rosto nas fotos 02 a 08 e 11 da obra; o I4 (13/01) depende disso #pendencia
- [ ] @bruno Dizer se a liberação das fotos vale para os próximos posts da obra e se dá para citar cliente, local e sistema #pendencia

**Pedir a terceiros ou fazer fora daqui**

- [ ] @bruno Contador: ler `reforma-tributaria-empreitada-incorporacao`, já no ar, antes do post 28 #pendencia
- [ ] @bruno Técnico: zona bioclimática de São Paulo no artigo de conforto térmico, antes do post 14 (08/01) #pendencia
- [ ] @bruno Search Console: pedir indexação de `laje-seca-steel-frame`, `iptu-2027-sao-paulo-casa-nova` e `contrato-obra-art-rrt-cronograma` #pendencia
- [ ] @bruno Confirmar que os posts 01, 02 e 04, que o painel mostra em 14, 16 e 18/12, saíram mesmo #pendencia
- [ ] @bruno Combinar com os sócios o comentário e o compartilhamento na primeira hora #pendencia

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
2. Limpeza do resto do site, depois da decisão do Bruno e do merge do PR 171, que mexe nos mesmos arquivos.
3. Quando cada lote de imagem chegar: olhar uma a uma, escolher, recortar, montar e mostrar.
4. Arte dos três carrosséis novos, depois do lote 4. Texto e roteiro prontos: [[carrossel-parede-por-comodo]], [[carrossel-radier-em-etapas]] e [[carrossel-calendario-manutencao]].
5. Oito vídeos propostos para abril, depois do lote 5 e do ok do Bruno para o tema.
6. Cards do admin: 03, 05, 06, 11 a 14, 19, 20 e 23 guardam texto antigo. Combinar antes de trocar, porque parte já foi publicada entre setembro e novembro.
7. `custo-steel-frame-m2-2026` e `cronograma-obra-steel-frame` citam 58 e 96 dias sem dizer que são dias úteis. Juntar numa errata.
8. `eficiencia-energetica-reforma-tributaria` diz que a ENCE chega ao restante do país em 2040; a tabela limita a municípios acima de 50 mil habitantes.

## Feito

| Data | Entrega | Onde |
|---|---|---|
| 24/12 | Portfólio sem números de obra, anos e satisfação, e sem os projetos fictícios no código. Visto no navegador, revisado por outro agente | PR 173, espera merge |
| 24/12 | Post 06 com INCC-M de dezembro e Focus de 18/12, texto e vídeo | `06-2026-12-30.txt`, `graficos/06-construir-em-2027-vale-a-pena.mp4` |
| 24/12 | ENCE, checklist, vantagens e loja conferidos com a fonte. Loja: 38 dias úteis eram tratados como corridos e a conta de aluguel mudou | `dados/` e `blog/drafts/` |
| 24/12 | Editor dos vídeos institucionais: corte 4:5, legenda, tarja, marca no fim e volume de rede social | `graficos/fontes/institucional.mjs` |
| 24/12 | Radier, comparativa de fundação e laje conferidos com a fonte, seis correções | `dados/` e `blog/drafts/` |
| 24/12 | Roteiro e texto de três carrosséis | `carrossel-*.md` |
| 23/12 | Galeria do `/lsf` com título "O que dá para construir" e sem metragens. Checks passando; não vista no navegador, porque a prévia da Vercel pede outra conta | PR 172, espera merge |
| 23/12 | Vídeo do I6 com fotos reais, 20 s, plano B de 27/01. Se a obra for filmada até 22/01, o vídeo gravado entra no lugar | PR 170, `graficos/I6-mostrar-o-sistema.mp4` |
| 23/12 | Seis artigos corrigidos ou refeitos no ar: três da CBS, projeto, entrada e parede | PR 170 |
| 23/12 | Errata em sete artigos no ar (peso da alvenaria, links 404, uma data da CBS) | PR 170, `dados/errata-2026-12-23.json` |
| 23/12 | Mapa de imagens: 274 prompts em 8 lotes | PR 170, `Docs/banco-imagens/2026-12-lote-geral/LEIA.md` |
| 23/12 | 14 vídeos de gráfico e 5 carrosséis | PR 170, `graficos/` |
| 21 a 22/12 | Calendário de 44 posts até 31/03 e os textos, menos o I12 | PR 170 |
| 14/12 e antes | Seis artigos novos, dois publicados à tarde, capas | [[handoff-2026-12-14-conteudo-dez-fev]] |

## Como o trabalho funciona

- **Pasta:** `.worktrees/conteudo-dez`, branch `conteudo/revalidar-05-06`, PR 170. Commit e push nele estão liberados; o merge é do Bruno. Mudança de código do site vai em branch própria a partir de `origin/main`.
- **Não tocar:** o checkout principal está em `codex/admin-performance-mobile`, com mais de 260 arquivos não commitados. `secrets/` (GA4 e GSC) só existe lá. O `node_modules` daqui é um atalho para `.worktrees/feedback-triage`, então aquela pasta não pode ser apagada.
- **Publicar artigo:** só com "Aprovo" do Bruno para aquele texto. `node --env-file=.env.local scripts/conteudo/pauta.mjs aprovar <id> --canais=blog --confirmar-aprovacao-humana --expected-updated-at=<iso>` e depois `publicar <id> --expected-updated-at=<iso>`. O comando regrava a capa local: desfazer com `git checkout`. O site leva 60 s para mostrar. O CLI pede o UUID completo.
- **Não publicar** a comparação com alvenaria pela pauta `0197a729`, que é do artigo de custo.
- **Vídeos e carrosséis:** um gerador por peça em `graficos/fontes/NN.mjs`, um por vez, de 10 a 15 minutos cada vídeo.
- **Verificar:** `check-linkedin.mjs` e `check-lote-linkedin.mjs` nos textos, `vault-validate.mjs` nas notas.
- **Regras de conteúdo:** público de 200 m² ou mais; sem travessão, aforismo nem cara de ChatGPT; post de marca fala da empresa e não descreve a foto; imagem gerada nunca entra como obra ou projeto da Berkahn; sem volume nem histórico de entregas. `30-prompts/` é travado.

Relacionado: [[blog]] · [[linkedin]] · [[site]] · [[2026-12-regra-de-conteudo]] · [[berkahn-brand]]
