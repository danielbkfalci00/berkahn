import { exportar } from './base.mjs';
import { barras } from './pecas.mjs';
const dados = [['Termoacústica', 277.05], ['Cerâmica', 262.85], ['Aço simples', 128.88]];
const maior = Math.max(...dados.map(d => d[1]));
await exportar('04-telhado-steel-frame-tipos-custo-m2', {
  titulo: ['Quanto custa', 'o telhado', 'por m²'],
  subtitulo: 'Estrutura e telha,<br>em São Paulo',
  fonteDados: 'SINAPI/Caixa, jul/2026. Por m² inclinado, desonerado, sem BDI.',
  ...barras(dados.map(([nome, valor]) => ({ nome, valor, fim: valor / maior })), { prefixo: 'R$' }),
}, 2.3);
