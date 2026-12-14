import { exportar } from './base.mjs';
import { linhas, CINZA } from './pecas.mjs';
const selic = [['2025-01-01', 12.25], ['2025-01-30', 13.25], ['2025-03-20', 14.25], ['2025-05-08', 14.75], ['2025-06-19', 15.00], ['2026-03-19', 14.75], ['2026-04-30', 14.50], ['2026-06-18', 14.25], ['2026-08-06', 14.00], ['2026-09-17', 13.75]];
const cred = [11.05, 10.02, 10.94, 10.64, 10.76, 10.49, 10.53, 10.49, 10.37, 10.42, 10.34, 10.78, 10.97, 10.68, 11.56, 11.12, 11.23, 11.22, 11.30, 11.28, 11.31, 10.69];
const fim = Date.parse('2026-12-11'), d = s => Date.parse(s);
const degraus = selic.flatMap(([s, v], i) => i ? [[d(s), selic[i - 1][1]], [d(s), v]] : [[d(s), v]]).concat([[fim, selic.at(-1)[1]]]);
await exportar('16-selic-2027-financiamento-construcao', {
  titulo: ['A Selic e', 'o juro da', 'casa própria'],
  subtitulo: 'Selic e crédito imobiliário,<br>em % ao ano',
  fonteDados: 'Banco Central. Selic meta até o Copom de dez/2026 (SGS 432) e crédito imobiliário<br>para pessoa física, média mensal até out/2026 (SGS 20774). Consulta em 11/12/2026.',
  fonteLonga: true,
  ...linhas([
    { nome: 'Selic', rotulo: '13,75', pontos: degraus, marcos: [{ x: d('2025-06-19'), y: 15, texto: '15,00' }] },
    { nome: 'Crédito', rotulo: '10,69', cor: CINZA, pontos: cred.map((v, i) => [Date.UTC(2025, i, 15), v]) },
  ], { xMin: d('2025-01-01'), xMax: fim, yMin: 9, yMax: 16, eixoY: [10, 12, 14, 16], eixoX: [[d('2025-01-01'), 'jan/25'], [d('2026-01-01'), 'jan/26'], [fim, 'dez/26']] }),
}, 2.6);
