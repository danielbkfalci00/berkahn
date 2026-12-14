import { exportar } from './base.mjs';
import { barras, CINZA } from './pecas.mjs';
const limite = 80, maior = 85;
const dados = [['Nervurada com EPS, laminado', 50], ['Maciça 10 cm, laminado e manta PP 5 mm', 54], ['Maciça 10 cm, laminado e manta PE 2 mm', 56], ['Maciça 12 cm, brita leve, laminado e manta PE', 60], ['Treliçada com EPS, laminado', 63], ['Maciça 12 cm, brita leve, porcelanato', 78], ['Treliçada com EPS, cerâmica esmaltada', 85]];
await exportar('20-acustica-entrepiso-steel-frame', {
  titulo: ['Ruído de', 'impacto', 'entre pisos'],
  subtitulo: 'Em dB, medido em lajes de concreto.<br>Quanto menor, melhor',
  fonteDados: `Em cinza, acima de ${limite} dB: não atende a NBR 15575-3. Não há ensaio publicado de<br>entrepiso seco de LSF. Índice L'nT,w em campo: Nunes, Zini e Pagnussat, Acústica e<br>Vibrações n. 46, dez/2014, Tabelas 4 e 5.`,
  fonteLonga: true,
  ...barras(dados.map(([nome, valor]) => ({ nome, valor, fim: valor / maior, cor: valor > limite ? CINZA : undefined })), { casas: 0, denso: true, topo: 92, passo: 93, atraso: 0.14 }),
}, 2.5);
