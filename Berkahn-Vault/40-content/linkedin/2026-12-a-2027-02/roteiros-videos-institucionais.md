---
tipo: documentacao
criado: 2026-12-22
atualizado: 2026-12-22
tags: [project/linkedin, status/active, domain/brand]
ai_summary: "Roteiros dos seis vídeos institucionais do LinkedIn de jan a mar/2027 (I3, I6, I9, I13, I14, I15): formato de gravação, o que filmar, tópicos de fala, legenda na tela e plano B com foto. O texto de cada post está no .txt do slot."
status: active
projeto: linkedin
---

# Roteiros dos vídeos institucionais, janeiro a março de 2027

O Bruno confirmou em 22/12 que haverá vídeos institucionais. Eles ficam na linha de marca, conforme a [[2026-12-regra-de-conteudo]], e as datas estão no `calendario.md`. O texto de cada post está no `.txt` do slot e passa no `check-linkedin.mjs --institucional`.

## Como gravar

- **Celular em pé**, com a câmera traseira, em 1080p ou 4K a 30 quadros. A entrega no feed é em 4:5 (1080x1350), cortada da gravação vertical. Por isso, a pessoa fica no centro e com folga acima da cabeça.
- **Luz:** de frente para uma janela ou na obra com o sol de lado. Nunca de costas para a janela.
- **Som:** microfone de lapela, se houver. Sem ele, o celular fica a meio metro de quem fala, longe de serra, betoneira e vento. Sem música, que entra só se a edição pedir.
- **Fala:** com as próprias palavras, a partir dos tópicos. Vale gravar duas ou três vezes e escolher a melhor. Errou, para, respira e retoma a frase, que o corte resolve.
- **Abertura:** a pessoa já falando, ou a obra já em movimento, no primeiro segundo. Sem vinheta de logo no começo.
- **Rosto e obra:** quem aparece de rosto assina autorização de imagem. Endereço, placa de carro e nome de cliente ficam fora do quadro.

**Entrega.** Os arquivos brutos vão para `Docs/banco-imagens/obras-projetos/` numa pasta com data. Lá eu corto, recorto em 4:5, faço a legenda a partir do roteiro, confiro com o áudio e coloco nome e função em uma tarja embaixo e a marca nos dois últimos segundos.

## V1 → I3, 06/01, Que empresa a gente quer ser

- **Quem:** um sócio, sentado ou em pé no escritório ou na obra.
- **Duração:** 40 a 50 s.
- **Tópicos, nesta ordem:**
  1. Nome e o que é a Berkahn: construtora de São Paulo que faz projeto e obra em Light Steel Frame.
  2. O que queremos ser: a construtora em que o cliente entende o que está comprando, com escopo e preço fechados antes da obra.
  3. Quando outro sistema atende melhor o projeto, a gente diz.
  4. Em 2027 vamos mostrar mais as obras e as pessoas, para que mais gente conheça o sistema.
  5. Convite: quem pensa em construir em 2027 pode chamar para uma primeira conversa.
- **Legenda na tela:** a fala, inteira.
- **Plano B:** foto dos sócios ou da obra, com o mesmo texto.

## V2 → I6, 27/01, Mostrar o sistema a quem nunca viu

- **Quem:** ninguém fala. É a obra andando.
- **Duração:** 40 s, de 6 a 8 cenas de 5 s.
- **O que gravar:** a lista "O que gravar na obra" do calendário, com câmera parada, 10 s por cena e a equipe trabalhando normalmente.
- **Legenda na tela,** três frases ao longo do vídeo:
  1. "Light Steel Frame em obra." A obra fotografada em dezembro é um interior comercial, então a legenda só diz "casa" se a gravação for de uma casa.
  2. "Estrutura de aço galvanizado, montada a seco."
  3. "Em 2027 vamos mostrar mais das nossas obras por aqui."
- **Plano B, pronto em 23/12:** `graficos/I6-mostrar-o-sistema.mp4`, 20 s, com quatro fotos reais sem rosto. Para mudar, editar `graficos/fontes/I6.mjs`.

## V3 → I9, 17/02, Quem faz a Berkahn

- **Quem:** Daniel Falci, Matheus Bertevello e Fábio Carvalho, um de cada vez e no mesmo lugar.
- **Duração:** 15 a 20 s por sócio, total de até 60 s.
- **Tópicos de cada um:**
  1. Nome e o que faz na Berkahn.
  2. Por que escolheu trabalhar com construção industrializada, numa frase sobre a própria história.
  3. Em que momento do projeto o cliente vai falar com ele.
- **Legenda na tela:** a fala, com nome e função na tarja.
- **Plano B:** três retratos, com o mesmo texto. O que cada um disser no vídeo, ou responder por escrito, entra no texto no lugar da frase genérica.

## V4 → I13, 17/03, Mais gente conhecendo o sistema por dentro

- **Quem:** uma visita real à obra, como cliente, arquiteto, corretor ou parceiro, com autorização de quem aparece.
- **Duração:** 30 a 45 s.
- **O que gravar:**
  - a chegada
  - alguém da Berkahn mostrando a parede aberta
  - uma pergunta do visitante e a resposta
  - se o visitante topar, ele dizendo em uma frase o que mais chamou a atenção
- **Legenda na tela:** a pergunta e a resposta, e o tipo de visitante (por exemplo "arquiteta"), sem nome se não houver autorização.
- **Condição:** o post só sai se a visita acontecer. Sem visita até 10/03, o slot recebe o I8 com fotos novas da obra.

## V5 → I14, 24/03, O que aprendemos nesta obra

- **Quem:** quem coordena a obra, na própria obra.
- **Duração:** 45 a 60 s.
- **Tópicos:**
  1. Três coisas que faria do mesmo jeito na próxima obra.
  2. Uma que faria diferente, e por quê.
- **Cuidado:** sem nome de cliente, endereço ou prazo. Problema de cliente não entra. Fala de processo da equipe.
- **Legenda na tela:** a fala, com a lista numerada aparecendo junto.
- **Plano B:** fotos da obra, com a lista dita por escrito pelo coordenador.

## V6 → I15, 31/03, O primeiro trimestre da Berkahn

- **Quem:** um sócio.
- **Duração:** 40 a 50 s.
- **Tópicos:**
  1. O que a empresa fez no trimestre. Só fatos que a Berkahn aceite publicar, sem número de obra ou contrato que não possa mostrar.
  2. O que mais apareceu nas conversas com quem quer construir.
  3. O que vem no segundo trimestre.
- **Legenda na tela:** a fala.
- **Plano B:** foto da equipe, com o texto ajustado ao que for dito.

## Verificação antes de publicar

- O texto do post está de acordo com o que foi dito no vídeo. Se a fala trouxer algo diferente, o texto muda, e não o contrário.
- A legenda na tela foi conferida com o áudio, palavra por palavra.
- Há autorização de imagem de cada rosto.

Relacionado: [[calendario]] · [[2026-12-regra-de-conteudo]] · [[berkahn-brand]]

## Como montar

O gerador é `graficos/fontes/institucional.mjs`, e cada vídeo tem a própria configuração. O modelo comentado é `graficos/fontes/institucional-I3.mjs`.

1. Colocar a gravação original do celular na pasta com data, sem passar pelo WhatsApp, que reduz a qualidade.
2. Preencher trechos, foco, nome e função na configuração, com `legendas: []`.
3. Conferir o corte em alguns segundos, sem gravar o vídeo. As imagens saem em `scripts/.cache/amostras/`:
   `node Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos/fontes/institucional.mjs Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos/fontes/institucional-I3.mjs 0 4 30`
4. Gravar com o mesmo comando sem os números no fim. O MP4 sai em `graficos/`.
5. Transcrever a fala a partir desse vídeo, em `legendas` ou em um `.srt`, e gravar de novo.
6. Assistir inteiro, com som, antes de publicar.

O gerador para e explica o que corrigir se sobrar campo a preencher, travessão, legenda com mais de duas linhas ou tempo fora do vídeo.
