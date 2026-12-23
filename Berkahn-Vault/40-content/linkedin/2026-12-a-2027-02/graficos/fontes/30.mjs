// Terreno quitado como entrada. Post de 22/03/2027. Caixa: financiamento de até 80% do valor total, terreno mais obra. Teto do SFH de R$ 2,25 milhões, conferir na véspera.
// Ideia: um bloco de terreno cortado, com terra e grama, e a casa crescendo em cima. A altura é a conta: 2 partes de terra, 8 de obra.
import { cil, clamp, cx, feita, frio, neutro, produzir, refletor, sorteio, texturas, vai } from './acervo3d.mjs';
import { projetar } from './cena3d.mjs';
import { tituloVivo } from './video.mjs';

const W = 1080, H = 1350, INI = 0.7, SOBE = 4.4, dur = 8.6;
// 1 unidade = 1 m de casa. Terreno com 2,1 de altura; casa com 8,4 até a cumeeira: 20% e 80%
const T = 2.1, C = 8.4, LX = 13.2, LY = 9.6, X = [-LX / 2, LX / 2], Y = [0, LY];
const camera = { olho: [-19, -31, 16.5], alvo: [0.2, 3.6, 2.95], abre: 42, lente: 0.05, desvio: [-0.2, 0.085] };
const terra = await feita('terra'), grama = await feita('grama'), concreto = await feita('concreto');
const materiais = {
  chao: { cor: [0.9, 0.89, 0.865], aspero: 0.9, reflexo: 0.015 }, terra: { cor: [1.0, 0.94, 0.88], textura: 'terra', escala: 3.4, aspero: 1, reflexo: 0, relevo: 2.4 }, humus: { cor: [0.42, 0.34, 0.28], textura: 'terra', escala: 2, aspero: 1, reflexo: 0, relevo: 2 }, grama: { cor: [1.05, 1.1, 0.9], textura: 'grama', escala: 2.6, aspero: 1, reflexo: 0, relevo: 3 }, pedra: { cor: [0.5, 0.47, 0.43], aspero: 0.95, varia: 0.3 },
  radier: { cor: [0.9, 0.89, 0.88], textura: 'concreto', escala: 3, aspero: 0.9 }, aco: { cor: [0.33, 0.36, 0.4], aspero: 0.34, reflexo: 0.18 }, osb: { textura: 'osb', escala: 2.6, aspero: 0.85 }, branco: { cor: [0.88, 0.87, 0.85], aspero: 0.85 }, telha: { cor: [0.06, 0.062, 0.066], aspero: 0.5, reflexo: 0.05 }, ripa: { cor: [0.84, 0.76, 0.68], textura: 'carvalho', escala: 2.4, aspero: 0.55, varia: 0.2 }, vidro: { cor: [0.045, 0.055, 0.065], aspero: 0.06, reflexo: 0.07 }, luz: { tipo: 'luz', brilha: [2.4, 1.5, 0.8] }, tronco: { cor: [0.2, 0.15, 0.11] }, folha: { cor: [0.17, 0.215, 0.11], aspero: 0.95, reflexo: 0, varia: 0.3 },
};
// casa: dois pavimentos de 10,4 m de frente, o de cima avançado, e telhado de duas águas com a cumeeira ao longo de y
const HX = [-5.2, 5.2], HY = [2.0, 8.6], YU = 0.9, PE = 2.72, Z1 = 0.24, Z2 = Z1 + PE + 0.28, Z3 = Z2 + PE, CUM = C, INCL = Math.atan2(CUM - Z3 - 0.12, HX[1] + 0.35) * 180 / Math.PI, LA = (HX[1] + 0.35) / Math.cos(INCL * Math.PI / 180);
/** Uma etapa cresce de baixo para cima; k de 0 a 1. */
const ergue = (k, a, b, m, e) => { const h = a[2] + (b[2] - a[2]) * k; return k > 0.004 ? [cx([a[0], a[1], T + a[2]], [b[0], b[1], T + h], m, e)] : []; };
const cena = f => {
  const s = f / 30, p = clamp((s - INI) / SOBE), et = (a, b) => vai((p - a) / (b - a)), r = sorteio(8), cs = [cx([-200, -60, -0.4], [200, 400, 0], 'chao')], cil3 = [], es = [];
  cs.push(cx([X[0], Y[0], 0], [X[1], Y[1], T - 0.34], 'terra'), cx([X[0], Y[0], T - 0.34], [X[1], Y[1], T - 0.06], 'humus'), cx([X[0] - 0.02, Y[0] - 0.02, T - 0.06], [X[1] + 0.02, Y[1] + 0.02, T], 'grama'));
  for (let i = 0; i < 44; i++) { const lado = r() > 0.42, z = 0.15 + r() * (T - 0.7), q = 0.05 + r() * 0.11; es.push({ c: lado ? [X[0] + 0.2 + r() * (LX - 0.4), Y[0] + q * 0.45, z] : [X[0] + q * 0.45, Y[0] + 0.2 + r() * (LY - 0.4), z], r: q, m: 'pedra' }); }
  // 1 fundação, 2 e 3 estrutura, 4 cobertura, 5 fechamento
  const k1 = et(0, 0.1), k2 = et(0.08, 0.36), k3 = et(0.32, 0.6), k4 = et(0.56, 0.82), k5 = et(0.76, 1);
  cs.push(...ergue(k1, [HX[0] - 0.25, HY[0] - 0.25, 0], [HX[1] + 0.25, HY[1] + 0.25, Z1], 'radier'));
  const quadro = (k, z0, z1, y0) => { for (let x = HX[0]; x <= HX[1] - 0.05; x += 0.6) for (const y of [y0, HY[1] - 0.09]) cs.push(...ergue(k, [x, y, z0], [x + 0.05, y + 0.09, z1], 'aco')); for (let y = y0; y <= HY[1] - 0.05; y += 0.6) for (const x of [HX[0], HX[1] - 0.09]) cs.push(...ergue(k, [x, y, z0], [x + 0.09, y + 0.05, z1], 'aco'));
    if (k > 0.97) cs.push(cx([HX[0], y0, T + z1 - 0.06], [HX[1], y0 + 0.09, T + z1], 'aco'), cx([HX[0], HY[1] - 0.09, T + z1 - 0.06], [HX[1], HY[1], T + z1], 'aco'), cx([HX[0], y0, T + z1 - 0.06], [HX[0] + 0.09, HY[1], T + z1], 'aco'), cx([HX[1] - 0.09, y0, T + z1 - 0.06], [HX[1], HY[1], T + z1], 'aco')); };
  quadro(k2, Z1, Z1 + PE, HY[0]); if (k2 > 0.97) { cs.push(cx([HX[0] - 0.05, YU - 0.05, T + Z1 + PE + 0.02], [HX[1] + 0.05, HY[1] + 0.05, T + Z2], 'osb')); quadro(k3, Z2, Z3, YU); }
  // tesouras e telhas
  if (k3 > 0.97) {
    const zc = T + CUM - 0.12; for (let y = YU; y <= HY[1]; y += 1.2) { const v = clamp(k4 * 2.2 - (y - YU) / (HY[1] - YU) * 0.9); if (v < 0.02) continue; for (const d of [-1, 1]) cs.push(cx([0, y, zc - 0.05], [d * LA * v, y + 0.06, zc], 'aco', { rot: [0, d * INCL, 0], pivo: [0, y, zc] })); cil3.push(cil([-0.03, y, T + Z3], [0.03, y + 0.06, T + Z3 + (CUM - Z3 - 0.16) * v], 0.03, 2, 'aco')); }
    const t = clamp(k4 * 2 - 1); if (t > 0.01) for (const d of [-1, 1]) cs.push(cx([0, YU - 0.35, zc + 0.01], [d * (LA + 0.05), YU - 0.35 + (HY[1] - YU + 0.7) * t, zc + 0.11], 'telha', { rot: [0, d * INCL, 0], pivo: [0, HY[0], zc] }));
  }
  // fechamento sobe em volta da casa
  if (k5 > 0.01) {
    const topo = (Z3 - Z1) * k5, pano = (a, b, z0, z1, m, lado, e) => { const h = Math.min(z1, Z1 + topo); if (h - z0 < 0.02) return; const yf = m === 'ripa' ? YU : HY[0]; cs.push(lado === 'f' ? cx([a, yf - 0.09, T + z0], [b, yf - 0.005, T + h], m, e) : cx([HX[0] - 0.09, a, T + z0], [HX[0] - 0.005, b, T + h], m, e)); };
    const vaosF = [[-4.7, 0.6, Z1 + 0.02, Z1 + 2.45], [1.5, 2.7, Z1 + 0.02, Z1 + 2.45], [3.4, 4.8, Z1 + 0.9, Z1 + 2.45], [-4.6, -1.6, Z2 + 0.1, Z2 + 2.4], [-0.9, 1.3, Z2 + 0.1, Z2 + 2.4], [2.2, 4.6, Z2 + 0.1, Z2 + 2.4]], vaosE = [[3.0, 6.6, Z1 + 0.02, Z1 + 2.45], [2.2, 4.6, Z2 + 0.6, Z2 + 2.4], [5.6, 7.4, Z2 + 0.6, Z2 + 2.4]];
    const face = (i, jj, vaos, lado, baixo, alto) => { for (const [z0, z1, m] of [[Z1, Z2 - 0.14, baixo], [Z2 - 0.14, Z3, alto]]) { const j = jj; let i0 = lado === 'e' && m === 'ripa' ? YU - 0.09 : i; const v = vaos.filter(q => q[2] >= z0 && q[2] < z1).sort((a, b) => a[0] - b[0]); let c = i0; for (const [a, b, u, w] of v) { pano(c, a, z0, z1, m, lado); pano(a, b, z0, u, m, lado); pano(a, b, w, z1, m, lado); if (Z1 + topo > w) { const yv = u >= Z2 ? YU : HY[0]; cs.push(lado === 'f' ? cx([a, yv - 0.03, T + u], [b, yv, T + w], 'vidro') : cx([HX[0] - 0.03, a, T + u], [HX[0], b, T + w], 'vidro')); } c = b; } pano(c, j, z0, z1, m, lado); } };
    face(HX[0] - 0.09, HX[1] + 0.05, vaosF, 'f', 'branco', 'ripa'); face(HY[0] - 0.09, HY[1], vaosE, 'e', 'branco', 'ripa');
    // empena da frente: fiadas finas que entram por baixo da telha, para a borda não aparecer
    const g = clamp((k5 - 0.75) / 0.25), F = 40, hE = CUM - 0.1 - Z3; for (let i = 0; i < F; i++) { const z = Z3 + i * hE / F, l = Math.min(HX[1] + 0.05, (HX[1] + 0.35) * (CUM - 0.09 - z) / (CUM - Z3 - 0.12)); if (g * F > i) cs.push(cx([-l, YU - 0.09, T + z], [l, YU - 0.005, T + z + hE / F], 'ripa', { uv: 0.31 })); }
  }
  for (const [x, y, h, q] of [[5.9, 0.7, 0.7, 0.4], [-6.1, 8.9, 0.8, 0.36], [6.0, 3.4, 0.9, 0.34], [-5.9, 0.6, 0.5, 0.3]]) for (let i = 0; i < 12; i++) { const a = r() * 6.28, d = r() * q; es.push({ c: [x + Math.cos(a) * d, y + Math.sin(a) * d, T + 0.1 + r() * h], r: 0.14 + r() * 0.14, m: 'folha' }); }
  return { texturas: { ...texturas('osb', 'carvalho'), terra, grama, concreto }, materiais, caixas: cs, cilindros: cil3, esferas: es, camera, luzes: [refletor([-17, -27, 29], [0, 3, 3], 4, 4, neutro(345)), refletor([26, -6, 12], [0, 3, 4], 5, 8, frio(9))], ceu: [[0.6, 0.59, 0.575], [0.67, 0.69, 0.73]], fundo: [0.57, 0.575, 0.585], exposicao: 1.2, contraste: 1.06, teto: 8 };
};
// cotas ao lado: 20% e 80%, na aresta da esquerda
const px = z => projetar(camera, [X[0], Y[1], z], W, H), XC = px(0)[0] - 34, yb = px(0)[1], yt = px(T)[1], yc = px(T + C)[1];
await produzir({
  nome: '30-terreno-como-entrada-financiamento', w: W, h: H, dur, claro: true, filme: { cena, amostras: 72, sub: 1 },
  html: `${tituloVivo(['O terreno quitado', 'como entrada'], 78, 112)}
<svg class="abs" width="${W}" height="${H}"><g stroke="#000" stroke-width="6" fill="none"><path d="M${XC - 16} ${yb}H${XC + 16}M${XC - 16} ${yt}H${XC + 16}M${XC} ${yb}V${yt}"/><path id="cota"/></g></svg>
<p class="abs pc" data-t style="right:${W - XC + 34}px;top:${(yb + yt) / 2 - 62}px"><b>20%</b>terreno</p><p class="abs pc" id="p80" data-t style="right:${W - XC + 34}px;top:${(yt + yc) / 2 - 62}px"><b><span id="n">80</span>%</b>financiados</p>
<p class="txt" id="fim" style="top:1052px;right:72px">Se o terreno vale 20% do total, terreno mais obra, o financiamento pode cobrir a obra inteira.</p><p class="txt fonte" style="top:1178px">Regras da Caixa. Imóvel de até R$ 2,25 milhões no SFH.</p>`,
  css: `.pc{text-align:right;font-size:38px;font-weight:500;letter-spacing:-.03em;line-height:1.2}.pc b{display:block;font-size:92px;font-weight:300;letter-spacing:-.06em;line-height:1}.fonte{font-size:34px;color:#5f5d57}`,
  seek: `s=>{const p=clamp((s-${INI})/${SOBE}),yt=${yt.toFixed(1)},yc=${yc.toFixed(1)},X=${XC.toFixed(1)},y=yt-14+(yc-yt+14)*p;um('#cota').setAttribute('d',p>.02?'M'+(X-16)+' '+(yt-14)+'H'+(X+16)+'M'+(X-16)+' '+y+'H'+(X+16)+'M'+X+' '+(yt-14)+'V'+y:'');um('#n').textContent=Math.round(80*p);ver('#p80',sai((s-${INI})/.5));ver('#fim',sai((s-${(INI + SOBE + 0.2).toFixed(2)})/.6),16)}`,
});
