// Etiqueta de eficiência energética (ENCE). Post de 01/03/2027. Resolução CGIEE 4/2025, Anexo I, Tabela 1: vale a data de protocolo do alvará.
// Ideia: uma cidade em maquete, à noite. Cada tipo de construção acende no ano em que a etiqueta passa a ser exigida. No fim ficam acesas as casas, que são de 2030.
// Só a luz muda: cada grupo é traçado uma vez e somado.
import { cil, cx, frio, produzir, refletor, sai, sorteio } from './acervo3d.mjs';
import { tituloVivo } from './video.mjs';

const W = 1080, H = 1350, dur = 9.4;
const MARCOS = [ // ano, instante em que acende, grupo, texto
  [2027, 0.5, 'federal', 'prédios públicos federais, com classe A.<br>No Rio Grande do Sul, em 2028'], [2030, 2.1, 'casas', 'casas novas e comércio em cidades<br>com mais de 100 mil habitantes, classe C'],
  [2032, 4.1, 'estadual', 'prédios públicos estaduais,<br>com classe A'], [2040, 5.4, 'pequena', 'casas e comércio em cidades<br>com mais de 50 mil habitantes, classe C']];
const FIM = 7.0;

// ---- cidade em maquete: 1 unidade = 3 m. As janelas ficam numa lista por grupo ---------------------
const corpo = [], janelas = { federal: [], casas: [], estadual: [], pequena: [] }, esferas = [], cilindros = [], r = sorteio(29);
const bloco = (a, b, m = 'papel') => corpo.push(cx(a, b, m));
/** Janela na fachada da frente (-y) ou da direita (+x). */
const janela = (g, lado, u0, u1, z0, z1, fixo) => { const e = 0.03; janelas[g].push(lado === 'f' ? { a: [u0, fixo - e, z0], b: [u1, fixo, z1] } : { a: [fixo, u0, z0], b: [fixo + e, u1, z1] }); };
const grade = (g, lado, u0, u1, n, z0, andares, pe, fixo, cheio = 1, larg = 0.56) => { const p = (u1 - u0) / n; for (let a = 0; a < andares; a++) for (let i = 0; i < n; i++) if (r() < cheio) janela(g, lado, u0 + i * p + p * (1 - larg) / 2, u0 + (i + 1) * p - p * (1 - larg) / 2, z0 + a * pe + pe * 0.24, z0 + a * pe + pe * 0.8, fixo); };
function casa(g, x, y, w, d, vira = 0) {
  const h = 0.95; bloco([x, y, 0], [x + w, y + d, h]); bloco([x - 0.12, y - 0.16, h], [x + w + 0.12, y + d + 0.1, h + 0.08], 'laje');
  const x2 = x + (vira ? w * 0.3 : 0), w2 = w * 0.7; bloco([x2, y + 0.1, h + 0.08], [x2 + w2, y + d, h * 2]); bloco([x2 - 0.12, y - 0.08, h * 2], [x2 + w2 + 0.12, y + d + 0.1, h * 2 + 0.08], 'laje');
  janela(g, 'f', x + w * 0.1, x + w * 0.62, 0.08, 0.8, y); janela(g, 'f', x + w * 0.72, x + w * 0.9, 0.08, 0.8, y); janela(g, 'f', x2 + w2 * 0.12, x2 + w2 * 0.46, h + 0.26, h * 2 - 0.16, y + 0.1); janela(g, 'f', x2 + w2 * 0.58, x2 + w2 * 0.88, h + 0.26, h * 2 - 0.16, y + 0.1);
  janela(g, 'd', y + d * 0.2, y + d * 0.6, 0.2, 0.78, x + w); janela(g, 'd', y + d * 0.35, y + d * 0.75, h + 0.28, h * 2 - 0.16, x2 + w2);
}
function chalet(g, x, y, w, d) { bloco([x, y, 0], [x + w, y + d, 0.62]); for (const s of [-1, 1]) corpo.push(cx([x + w / 2 - 0.02, y - 0.08, 0.86], [x + w / 2 + w * 0.62, y + d + 0.08, 0.92], 'laje', { rot: [0, s > 0 ? 28 : 152, 0], pivo: [x + w / 2, y, 0.89] })); janela(g, 'f', x + w * 0.16, x + w * 0.42, 0.18, 0.5, y); janela(g, 'f', x + w * 0.6, x + w * 0.84, 0.08, 0.5, y); janela(g, 'd', y + d * 0.3, y + d * 0.7, 0.18, 0.5, x + w); }
// prédio público federal, com colunata
bloco([-7.6, 5.2, 0], [-1.4, 8.6, 5.4]); bloco([-7.9, 4.9, 5.4], [-1.1, 8.9, 5.6], 'laje'); bloco([-7.9, 4.1, 1.02], [-1.1, 5.2, 1.16], 'laje'); for (let i = 0; i < 8; i++) cilindros.push(cil([-7.62 + i * 0.86, 4.2, 0], [-7.42 + i * 0.86, 4.4, 1.02], 0.1, 2, 'papel'));
grade('federal', 'f', -7.4, -1.6, 9, 1.2, 4, 1.02, 5.2, 1, 0.6); grade('federal', 'd', 5.5, 8.4, 4, 0.2, 5, 1.02, -1.4, 1, 0.6); janela('federal', 'f', -7.2, -1.8, 0.1, 0.92, 5.2);
// prédio estadual, comprido e baixo
bloco([-11.6, -0.2, 0], [-6.2, 2.6, 2.0]); bloco([-11.8, -0.5, 2.0], [-6.0, 2.8, 2.12], 'laje'); grade('estadual', 'f', -11.4, -6.4, 9, 0.04, 2, 0.98, -0.2, 1, 0.66); grade('estadual', 'd', 0.1, 2.4, 3, 0.04, 2, 0.98, -6.2, 1, 0.62);
// casas novas, dois prédios e comércio
for (const [x, y, w, d, v] of [[-3.9, -5.6, 2.6, 2.0, 0], [-0.3, -6.0, 2.9, 2.1, 1], [3.6, -5.2, 2.7, 2.0, 0], [-4.4, -1.5, 2.5, 1.9, 1], [-0.7, -1.9, 2.8, 2.0, 0], [3.1, -1.3, 2.6, 1.9, 1], [7.3, -4.4, 2.6, 2.0, 1]]) casa('casas', x, y, w, d, v);
bloco([2.4, 5.4, 0], [4.8, 7.8, 8.2]); grade('casas', 'f', 2.5, 4.7, 4, 0.3, 8, 0.97, 5.4, 0.8); grade('casas', 'd', 5.5, 7.7, 4, 0.3, 8, 0.97, 4.8, 0.74);
bloco([6.6, 3.6, 0], [9.0, 5.8, 5.4]); grade('casas', 'f', 6.7, 8.9, 4, 0.3, 5, 1.0, 3.6, 0.85); grade('casas', 'd', 3.7, 5.7, 3, 0.3, 5, 1.0, 9.0, 0.8);
bloco([-0.4, 2.2, 0], [2.6, 3.9, 1.15]); bloco([-0.6, 1.9, 1.15], [2.8, 4.0, 1.24], 'laje'); janela('casas', 'f', -0.2, 1.0, 0.06, 0.96, 2.2); janela('casas', 'f', 1.14, 2.4, 0.06, 0.96, 2.2);
// cidade menor, ao fundo
for (const [x, y, w, d] of [[8.8, 13.2, 1.6, 1.4], [11.2, 12.4, 1.5, 1.4], [6.6, 14.8, 1.5, 1.3], [10.6, 15.6, 1.6, 1.4], [13.4, 14.4, 1.5, 1.3], [4.3, 13.0, 1.5, 1.3], [8.4, 17.4, 1.5, 1.3], [13.2, 17.6, 1.6, 1.4], [5.4, 17.2, 1.5, 1.3]]) chalet('pequena', x, y, w, d);
// ruas, árvores e base
corpo.push(cx([-60, -60, -1], [60, 80, 0], 'chao'), cx([-14, -3.4, 0], [14, -2.5, 0.012], 'rua'), cx([-14, 0.85, 0], [16, 1.65, 0.012], 'rua'), cx([5.9, -8, 0], [6.7, 20, 0.014], 'rua'), cx([-5.7, -8, 0], [-4.9, 20, 0.014], 'rua'), cx([2, 10.9, 0], [18, 11.6, 0.013], 'rua'));
for (const [x, y] of [[-6.6, -4.2], [-6.9, -6.1], [2.9, -3.1], [6.2 + 0.9, -1.6], [8.6, -1.2], [9.7, 0.2], [-4.4, 3.4], [-9.4, 5.4], [-10.8, 7.2], [0.7, 6.8], [1.2, 5.0], [10.6, 2.6], [10.4, -5.6], [-1.3, -3.9], [2.2, -7.2], [3.4, 15.4], [11.9, 19.2], [15.4, 12.6], [7.1, 12.5], [-8.6, -2.2], [-10.9, -3.0]]) { const h = 0.7 + r() * 0.5; cilindros.push(cil([x - 0.04, y - 0.04, 0], [x + 0.04, y + 0.04, h], 0.04, 2, 'tronco')); for (let i = 0; i < 9; i++) { const a = r() * 6.28, q = r() * 0.34; esferas.push({ c: [x + Math.cos(a) * q, y + Math.sin(a) * q, h + 0.1 + r() * 0.5], r: 0.2 + r() * 0.16, m: 'copa' }); } }

const materiais = {
  papel: { cor: [0.74, 0.73, 0.71], aspero: 0.9, reflexo: 0.02 }, laje: { cor: [0.8, 0.79, 0.77], aspero: 0.9, reflexo: 0.02 }, chao: { cor: [0.13, 0.13, 0.135], aspero: 0.85, reflexo: 0.03 }, rua: { cor: [0.2, 0.2, 0.21], aspero: 0.6, reflexo: 0.04 },
  copa: { cor: [0.12, 0.15, 0.12], aspero: 1, reflexo: 0, varia: 0.3 }, tronco: { cor: [0.1, 0.09, 0.08] }, apagada: { cor: [0.02, 0.024, 0.03], aspero: 0.1, reflexo: 0.06 }, acesa: { tipo: 'luz', brilha: [4.4, 2.25, 0.82] },
};
const todas = Object.keys(janelas), vidro = sem => todas.filter(g => g !== sem).flatMap(g => janelas[g].map(j => ({ ...j, m: 'apagada' })));
const camera = { olho: [19, -31, 23], alvo: [0.7, 1.6, 0.4], abre: 40, lente: 0.16, desvio: [0.0, 0.03] };
const cena = { materiais, caixas: corpo, cilindros, esferas, camera, exposicao: 1.15, contraste: 1.07, teto: 3 };
const grupos = { lua: { caixas: vidro(), luzes: [refletor([-26, 6, 34], [0, 2, 0], 10, 10, frio(3.6))], ceu: [[0.012, 0.016, 0.025], [0.045, 0.058, 0.088]], amostras: 600 }, ...Object.fromEntries(todas.map(g => [g, { caixas: [...vidro(g), ...janelas[g].map(j => ({ ...j, m: 'acesa' }))], amostras: 1100 }])) };
const pesos = f => { const s = f / 30, v = { lua: 1 }, volta = sai((s - FIM) / 0.7); for (const [, t, g] of MARCOS) v[g] = sai((s - t) / 0.55) * (g === 'casas' ? 1 + 0.12 * volta : 1 - 0.8 * volta); return v; };

await produzir({
  nome: '22-ence-obrigatoria-etiqueta-eficiencia-casa', w: W, h: H, dur, filme: { cena, grupos, pesos, filtro: 5, forca: 2.4 },
  html: `<i class="veu" style="top:0;height:400px;background:linear-gradient(180deg,rgba(0,0,0,.7),transparent)"></i><i class="veu" style="top:780px;height:570px;background:linear-gradient(180deg,transparent,rgba(0,0,0,.94) 58%)"></i>
${tituloVivo(['Quando a etiqueta de', 'energia passa a valer'], 78, 100)}
<p class="abs ano" id="ano" data-t>2030</p><p class="txt" id="tx" style="top:1072px;right:72px"></p><p class="txt fonte" style="top:1180px">Resolução CGIEE 4/2025</p>`,
  css: `.ano{left:64px;top:894px;font-size:176px;font-weight:300;letter-spacing:-.065em;line-height:1}.fonte{font-size:34px;color:#a9a59d}#tx{font-size:36px;line-height:1.28}`,
  seek: `s=>{const M=${JSON.stringify(MARCOS.map(([a, t, , x]) => [a, t, x]))},F=${FIM};let i=-1;M.forEach((m,k)=>{if(s>=m[1])i=k});
    if(s>=F){um('#ano').textContent='2030';um('#tx').innerHTML='<b>Para casas novas, em cidades com mais de<br>100 mil habitantes. São Paulo é uma delas.</b>'}else if(i<0){um('#ano').textContent='2026';um('#tx').innerHTML='para casas, ainda voluntária'}else{const prox=M[i];um('#ano').textContent=prox[0];um('#tx').innerHTML=prox[2]}
    const t0=s>=F?F:i<0?-1:M[i][1];ver('#ano',.25+.75*sai((s-t0)/.35));ver('#tx',sai((s-t0-.05)/.4))}`,
});
