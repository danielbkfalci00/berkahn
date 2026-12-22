import { exportar } from './base.mjs';
import { barras, CINZA } from './pecas.mjs';
const v0 = 144;
await exportar('29-steel-frame-aguenta-vento-forte', {
  titulo: ['O vento', 'do projeto'],
  subtitulo: 'Em km/h. O cálculo parte da<br>norma e do terreno, e não<br>do recorde da cidade',
  fonteDados: 'CGE da Prefeitura de São Paulo, estação Lapa, rajada de 10/12/2025.<br>ABNT NBR 6123, velocidade básica de 40 m/s na Grande São Paulo.',
  fonteLonga: true,
  ...barras([
    { nome: 'Rajada na Lapa', detalhe: 'dez/2025', valor: 98.1, fim: 98.1 / v0, cor: CINZA },
    { nome: 'Velocidade básica da norma', valor: v0, fim: 1, conta: false },
  ], { casas: 1, topo: 140, passo: 260 }),
}, 2.2);
