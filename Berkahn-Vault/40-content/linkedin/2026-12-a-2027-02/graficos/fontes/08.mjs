import { exportar } from './base.mjs';
import { linhas, CINZA } from './pecas.mjs';
// [meses desde jan/2023, CUB-SP, INCC-M]
const pts = [[0, 100.0, 100.0], [5, 102.2, 101.8], [11, 102.4, 103.0], [17, 104.7, 105.9], [23, 106.6, 109.8], [29, 109.0, 113.5], [35, 111.0, 116.3], [41, 116.1, 121.2], [46, 117.5, 123.7]];
await exportar('08-preco-steel-frame-cub-incc-2023-2026', {
  titulo: ['O custo', 'da obra', 'desde 2023'],
  subtitulo: 'Índices da construção,<br>janeiro de 2023 = 100',
  fonteDados: 'SindusCon-SP (CUB global, São Paulo) e FGV (INCC-M, nacional,<br>SGS 192 do Banco Central). Até nov/2026, coleta em 11/12/2026.',
  fonteLonga: true,
  ...linhas([
    { nome: 'CUB-SP', rotulo: '117,5', pontos: pts.map(p => [p[0], p[1]]) },
    { nome: 'INCC-M', rotulo: '123,7', cor: CINZA, pontos: pts.map(p => [p[0], p[2]]) },
  ], { xMin: 0, xMax: 46, yMin: 100, yMax: 125, eixoY: [100, 105, 110, 115, 120, 125], eixoX: [[0, '2023'], [12, '2024'], [24, '2025'], [36, '2026']] }),
}, 2.6);
