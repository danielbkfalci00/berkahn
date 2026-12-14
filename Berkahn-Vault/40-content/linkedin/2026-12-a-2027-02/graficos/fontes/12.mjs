import { exportar } from './base.mjs';
import { linhas, CINZA } from './pecas.mjs';
const alv = [1250000, 1262250, 1274860, 1287852, 1301248, 1315073, 1329352, 1344113, 1359385, 1375198, 1391585];
const lsf = [1325000, 1335825, 1346902, 1358246, 1369873, 1381801, 1394046, 1406629, 1419569, 1432889, 1446609];
const mil = v => Math.round(v / 1000).toLocaleString('pt-BR');
const serie = a => a.map((v, i) => [i, v / 1e3]);
await exportar('12-steel-frame-vs-alvenaria', {
  titulo: ['Steel frame', 'e alvenaria', 'em 10 anos'],
  subtitulo: 'Estimativa do custo acumulado<br>de uma casa de 250 m², em R$ mil',
  fonteDados: 'Escala a partir de R$ 1,2 milhão. Hipóteses: energia de 6.000 kWh/ano na alvenaria e 4.200 no steel frame, R$ 1,00/kWh com alta de 6% ao ano; manutenção de 0,5% ao ano. Estimativa Berkahn, ref. CUB SindusCon-SP nov/2026; tarifa via InfoMoney.',
  fonteLonga: true,
  ...linhas([
    { nome: 'Steel frame', rotulo: mil(lsf[10]), pontos: serie(lsf), marcos: [{ x: 0, y: lsf[0] / 1e3, texto: mil(lsf[0]), ancora: 'start', sobe: 48 }] },
    { nome: 'Alvenaria', rotulo: mil(alv[10]), cor: CINZA, pontos: serie(alv), marcos: [{ x: 0, y: alv[0] / 1e3, texto: mil(alv[0]), ancora: 'start', abaixo: true }] },
  ], { xMin: 0, xMax: 10, yMin: 1200, yMax: 1450, eixoY: [], eixoX: [[0, 'Obra pronta'], [5, '5 anos'], [10, '10 anos']], altura: 630 }),
}, 2.6);
