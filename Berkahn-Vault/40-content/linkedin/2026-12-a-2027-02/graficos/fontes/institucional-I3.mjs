// V1 · I3 · 06/01/2027 · Que empresa a gente quer ser. Um sócio falando, de 40 a 50 s. Roteiro em roteiros-videos-institucionais.md.
// Serve de modelo para os outros vídeos: copie com o nome institucional-<slot>.mjs. Enquanto houver PREENCHER, o gerador não grava.
// Todos os tempos são em segundos e aceitam decimal.
export default {
  // Nome do MP4 na pasta graficos.
  saida: 'I3-que-empresa-a-gente-quer-ser',

  // Pasta das gravações, a partir da raiz do repositório.
  pasta: 'Docs/banco-imagens/obras-projetos/PREENCHER-pasta-com-data',

  // Os trechos, na ordem em que aparecem. entrada e saida são tempos da gravação original.
  // Corte a primeira entrada bem no começo da fala, para o vídeo já abrir com a pessoa.
  // O mesmo arquivo pode entrar várias vezes, para tirar erro e pausa do meio.
  clipes: [
    {
      arquivo: 'PREENCHER.MOV',
      entrada: 0,
      saida: 10,
      // Ponto da gravação que fica no centro do corte 4:5. x: 0 esquerda, 1 direita. y: 0 alto, 1 embaixo. zoom: 1 é o mais aberto.
      foco: { x: 0.5, y: 0.45, zoom: 1 },
      // Opcionais, para igualar um trecho ao outro:
      // volume: 3,     mais ou menos decibéis só neste trecho
      // mudo: true,    tira o som deste trecho
      // brilho: 1.1,   clareia (acima de 1) ou escurece (abaixo de 1)
    },
    // { arquivo: 'PREENCHER.MOV', entrada: 14.2, saida: 31 },
  ],

  // Tarja de nome e função. Uma por pessoa; no V3 são três. Sem inicio e fim, entra em 0,6 s e fica 5 s.
  tarjas: [
    { nome: 'PREENCHER nome do sócio', funcao: 'PREENCHER função na Berkahn', inicio: 0.6, fim: 5.6 },
  ],

  // Legenda: a fala inteira, transcrita do que a pessoa disse, no máximo duas linhas por vez.
  // Os tempos são do vídeo já montado. Grave uma vez com "legendas: []", assista e transcreva dali.
  // Os tópicos do roteiro servem de guia para quem fala e não entram aqui como fala.
  legendas: [
    { inicio: 0, fim: 2.5, texto: 'PREENCHER com a transcrição' },
  ],
  // Ou um arquivo .srt no lugar de "legendas" (apague a lista acima):
  // srt: 'Docs/banco-imagens/obras-projetos/PREENCHER/I3.srt',
};
