import { exportar } from './base.mjs';
import { colunas } from './pecas.mjs';
const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const mm = [292.1, 257.7, 229.1, 87.0, 66.3, 59.7, 48.4, 32.3, 83.3, 127.2, 143.9, 231.3];
const cheios = new Set([0, 1, 11]);
await exportar('18-obra-epoca-de-chuva-steel-frame', {
  titulo: ['Quanto', 'chove em', 'São Paulo'],
  subtitulo: 'Média mensal, em mm. Janeiro<br>e fevereiro somam um terço do ano',
  fonteDados: 'INMET, normal climatológica de 1991 a 2020, Mirante de Santana.',
  ...colunas(meses.map((nome, i) => ({ nome, valor: mm[i], destaque: cheios.has(i) })), { max: 300 }),
}, 2.3);
