import { exportar } from './base.mjs';
import { barras, CINZA } from './pecas.mjs';
const limite = 2.5;
const dados = [{ nome: 'Light Steel Frame', valor: 0.70 }, { nome: 'Bloco cerâmico', valor: 2.48 }, { nome: 'Limite da norma', valor: limite, cor: CINZA }];
await exportar('14-steel-frame-esquenta-conforto-termico', {
  titulo: ['Quanto calor', 'a parede', 'deixa passar'],
  subtitulo: 'Transmitância térmica, em W/m²K.<br>Quanto menor, melhor',
  fonteDados: 'LSF com placa cimentícia, OSB, lã de vidro 9 cm e gesso (Bezerra et al., ENCAC 2023).<br>Bloco de 6 furos, 14 cm (NBR 15220-3). Limite para as zonas 3 a 8 com fachada<br>escura (NBR 15575-4, Tab. 13).',
  fonteLonga: true,
  ...barras(dados.map(d => ({ ...d, fim: d.valor / limite })), { topo: 96, passo: 218 }),
}, 2.3);
