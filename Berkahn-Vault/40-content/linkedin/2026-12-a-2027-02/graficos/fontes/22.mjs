import { exportar } from './base.mjs';
import { barras, CINZA } from './pecas.mjs';
const dados = [['Pública federal, exceto RS', 'A, NZEB em 2035', 2027], ['Pública federal no RS', 'A, NZEB em 2037', 2028], ['Residencial, +100 mil hab.', 'C', 2030], ['Interesse social, todo o país', 'C', 2030], ['Comercial e serviços, +100 mil hab.', 'C', 2030], ['Estaduais e distritais', 'A, NZEB em 2037', 2032], ['Resid., com. e serviços, +50 mil hab.', 'C', 2040]];
const X = ano => (ano - 2026) / (2041 - 2026);
await exportar('22-ence-obrigatoria-etiqueta-eficiencia-casa', {
  titulo: ['Quando', 'a ENCE', 'passa a valer'],
  subtitulo: 'Ano de início e classe mínima<br>da etiqueta de eficiência',
  fonteDados: 'NZEB: classe A com 50% ou mais da energia primária gerada no local. Classe C aceita<br>autodeclaração com ART ou RRT. Vale a data de protocolo do alvará, a partir de 1º de<br>janeiro. Resolução CGIEE 4/2025 (MME), Anexo I, Tabela 1; arts. 2, 4, 7 e 9.',
  fonteLonga: true,
  ...barras(dados.map(([nome, classe, ano]) => ({ nome, detalhe: `classe ${classe}`, valor: ano, ini: X(ano), fim: 1, conta: false, cor: classe === 'C' ? CINZA : undefined })), { denso: true, topo: 92, passo: 93, atraso: 0.14 }),
}, 2.5);
