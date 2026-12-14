import { exportar } from './base.mjs';
import { linhas, CINZA } from './pecas.mjs';
const selic = [['2024-01-01', 11.75], ['2024-02-01', 11.25], ['2024-03-21', 10.75], ['2024-05-09', 10.5], ['2024-09-19', 10.75], ['2024-11-07', 11.25], ['2024-12-12', 12.25], ['2025-01-30', 13.25], ['2025-03-20', 14.25], ['2025-05-08', 14.75], ['2025-06-19', 15], ['2026-03-19', 14.75], ['2026-04-30', 14.5], ['2026-06-18', 14.25], ['2026-08-06', 14], ['2026-09-17', 13.75]];
const incc = [3.25, 3.23, 3.30, 3.48, 3.68, 3.76, 4.41, 4.83, 5.22, 5.71, 6.07, 6.33, 6.84, 7.17, 7.32, 7.52, 7.16, 7.20, 7.43, 7.49, 7.07, 6.58, 6.41, 6.09, 6.01, 5.83, 5.80, 6.28, 6.82, 6.70, 6.40, 6.55, 6.60, 6.75, 6.77];
const fim = Date.parse('2026-12-11'), d = s => Date.parse(s);
const degraus = selic.flatMap(([s, v], i) => i ? [[d(s), selic[i - 1][1]], [d(s), v]] : [[d(s), v]]).concat([[fim, selic.at(-1)[1]]]);
await exportar('06-construir-em-2027-vale-a-pena', {
  titulo: ['Juro alto,', 'obra', 'mais cara'],
  subtitulo: 'Selic e custo da construção,<br>em % ao ano',
  fonteDados: 'Banco Central, Selic meta até 09/12/2026 (SGS 432).<br>FGV, INCC-M em 12 meses até nov/2026 (SGS 7456).',
  fonteLonga: true,
  ...linhas([
    { nome: 'Selic', rotulo: '13,75', pontos: degraus, marcos: [{ x: d('2025-06-19'), y: 15, texto: '15,00' }] },
    { nome: 'INCC-M', rotulo: '6,77', cor: CINZA, pontos: incc.map((v, i) => [Date.UTC(2024, i, 15), v]) },
  ], { xMin: d('2024-01-01'), xMax: fim, yMin: 0, yMax: 17, eixoY: [0, 5, 10, 15], eixoX: [[d('2024-01-01'), '2024'], [d('2025-01-01'), '2025'], [d('2026-01-01'), '2026']] }),
}, 2.6);
