# Mapa de imagens, 23/12/2026

274 imagens em 8 lotes, na ordem em que valem mais a pena. Cada `LOTE-N.md` já traz a direção de arte, um prompt por imagem e o nome do arquivo.

| Lote | O que é | Imagens | Quando faz falta |
|---|---|---|---|
| 1 | Fotos dos posts do LinkedIn, duas opções cada | 18 | o primeiro post é 28/12; o último, 25/03 |
| 2 | Capas novas do blog | 26 | a de custo entra na edição 2027, em 11/01 |
| 3 | Dentro dos artigos mais buscados | 49 | janeiro |
| 4 | Três carrosséis novos, que também ilustram artigos | 17 | radier em 18/01, os outros em abril |
| 5 | Vídeo: 20 texturas, 6 fundos e 8 vídeos novos | 50 | abril |
| 6 | Dentro dos artigos de busca média | 50 | fevereiro |
| 7 | Páginas do site com foto de banco | 17 | sem data |
| 8 | Dentro dos artigos menos buscados | 47 | quando sobrar tempo |

## Como rodar

No Codex, aberto na pasta do projeto, um lote por vez:

> Leia o arquivo `Docs/banco-imagens/2026-12-lote-geral/LOTE-1.md` e execute a tarefa.

Se parar no meio, mande a mesma frase: ele pula o que já existe. Para gerar em outra ferramenta, cole a parte "Direção" uma vez e depois os itens da lista.

Quando um lote terminar, é só avisar. Eu olho uma a uma, escolho, recorto, monto a peça ou o artigo e mostro antes de publicar.

## O que não dá para gerar

Aqui a imagem precisa ser real, porque o post fala da Berkahn e de pessoas de verdade.

| Data | Post | Foto ou vídeo real |
|---|---|---|
| 29/12 | I2 | sócios ou a apresentação em Limeira |
| 06/01 | I3 | vídeo de um sócio |
| 13/01 | I4 | equipe, com autorização de imagem |
| 20/01 | I5 | sócios |
| 27/01 | I6 | vídeo da obra |
| 03/02 | I7 | apresentação em Limeira |
| 11/02 | I8 | avanço da obra |
| 17/02 | I9 | vídeo dos três sócios |
| 03/03 | I11 | equipe |
| 10/03 | I12 | uma profissional real |
| 17, 24 e 31/03 | I13, I14 e I15 | vídeos gravados |

As imagens geradas são ilustração. Nunca entram como obra, cliente ou projeto da Berkahn.

## O que ficou de fora

- **Portfólio e projetos (`data/projects.ts`):** só foto ou projeto real.
- **Atenção na página `/lsf`:** a seção "Projetos em Light Steel Frame" usa seis fotos de banco com nome e metragem, como "Residência Contemporânea 180m²". Trocar só a foto não resolve: o título também precisa mudar, para algo como "O que dá para construir", sem metragem.
- **Fotos de floresta e pedreira da página de sustentabilidade:** mostram lugares reais e continuam como estão.
- **Os 14 vídeos e 5 carrosséis prontos:** não precisam de imagem nova. As texturas do lote 5 servem aos próximos.
