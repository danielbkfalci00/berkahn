import { exportar } from './base.mjs';
import { barras, CINZA } from './pecas.mjs';
await exportar('30-terreno-como-entrada-financiamento', {
  titulo: ['O terreno', 'como entrada'],
  subtitulo: 'Parte do valor total do<br>imóvel, somando terreno<br>e obra, em %',
  fonteDados: 'Caixa, financiamento de construção em terreno próprio: até 80% do valor total.<br>Teto do SFH: R$ 2,25 milhões de valor do imóvel.',
  fonteLonga: true,
  ...barras([
    { nome: 'Terreno quitado', detalhe: 'no mínimo', valor: 20, fim: 0.2 },
    { nome: 'Financiamento', detalhe: 'até', valor: 80, ini: 0.2, fim: 1, cor: CINZA },
  ], { casas: 0, sufixo: '%', topo: 140, passo: 260 }),
}, 2.2);
