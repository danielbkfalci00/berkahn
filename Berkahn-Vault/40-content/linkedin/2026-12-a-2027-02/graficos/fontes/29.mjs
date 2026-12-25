// Vento forte. Post de 19/03/2027. CGE da Prefeitura de São Paulo, estação Lapa, 98,1 km/h em 10/12/2025; ABNT NBR 6123, 40 m/s (144 km/h) na Grande São Paulo.
// Ideia: túnel de vento. A fumaça passa pela casa na rajada medida e depois na velocidade de que o projeto parte. No fim, os pontos que prendem a casa ao chão.
// A fumaça é simulada em fluido.mjs, com a silhueta da casa como obstáculo. Vídeo horizontal, porque o vento corre de lado.
import { join } from 'node:path';
import { cil, cx, desenhada, frio, neutro, produzir, refletor, texturas, vai } from './acervo3d.mjs';
import { projetar, QUADROS } from './cena3d.mjs';
import { simular } from './fluido.mjs';
import { tituloVivo } from './video.mjs';

const W = 1200, H = 675, DPR = 1.6, dur = 9.6, N = Math.ceil(dur * 30) + 1, V1 = 98.1, V2 = 144, MUDA = 3.6;
const vento = s => V1 + (V2 - V1) * vai((s - MUDA) / 1.1);
// casa de dois pavimentos vista de frente, 1 unidade = 1 m
const camera = { olho: [0, -42, 3.0], alvo: [0, 0, 3.0], abre: 16.4, desvio: [-0.68, 0.08] };
const HX = 4.2, Z1 = 0.25, PE = 2.75, Z2 = Z1 + PE + 0.3, Z3 = Z2 + PE, CUM = 8.25, INCL = Math.atan2(CUM - Z3, HX + 0.5) * 180 / Math.PI, LA = (HX + 0.5) / Math.cos(INCL * Math.PI / 180), CH = 0;
const px = (x, z) => projetar(camera, [x, 0, z], W * DPR, H * DPR).map(v => v.toFixed(1)).join(' ');
const casa = `<path d="M${px(-HX, CH - 0.1)}L${px(-HX, Z3 - 0.15)}L${px(-HX - 0.5, Z3 - 0.3)}L${px(-HX - 0.5, Z3 + 0.05)}L${px(0, CUM + 0.12)}L${px(HX + 0.5, Z3 + 0.05)}L${px(HX + 0.5, Z3 - 0.3)}L${px(HX, Z3 - 0.15)}L${px(HX, CH - 0.1)}Z" fill="#fff"/>`, solo = projetar(camera, [0, 0, CH], W * DPR, H * DPR)[1];
await simular('29-vento', { w: W * DPR, h: H * DPR, quadros: N, passos: 2, aquece: 170, escala: 3, mascara: `${casa}<rect x="0" y="${solo.toFixed(1)}" width="${W * DPR}" height="600" fill="#fff"/>`,
  regra: i => ({ dt: 1 / 60, fonte: 'fumaca', vento: 0.62 * vento(i / 30) / V1, solo: 1 - solo / (H * DPR), gira: 0.006, perdeV: 1, perde: 0.9992, fios: 17, grosso: 0.2, de: 1 - solo / (H * DPR) + 0.02, ate: 0.985, ganho: 1.9, jacobi: 80 }) });

const materiais = {
  aco: { cor: [1.0, 1.03, 1.08], textura: 'aco', escala: 1.6, aspero: 0.3, reflexo: 0.26 }, fita: { cor: [0.98, 0.98, 1], aspero: 0.25, reflexo: 0.3 }, chao: { cor: [0.055, 0.056, 0.06], aspero: 0.35, reflexo: 0.05 }, radier: { cor: [0.42, 0.42, 0.42], aspero: 0.9 }, telha: { cor: [0.12, 0.125, 0.135], aspero: 0.42, reflexo: 0.07 }, forro: { cor: [0.045, 0.047, 0.052], aspero: 0.9 }, piso: { cor: [0.5, 0.47, 0.42], aspero: 0.8 },
  hold: { cor: [1.0, 0.98, 0.94], aspero: 0.2, reflexo: 0.35 }, fumaca: { tipo: 'chama', textura: 'fumaca', brilha: [0.82, 0.86, 0.92] },
};
const base = (() => {
  const r = [cx([-90, -80, -2], [90, 60, CH], 'chao'), cx([-HX - 0.35, -0.3, 0], [HX + 0.35, 6, Z1], 'radier'), cx([-HX, 5.4, Z1], [HX, 5.5, Z3], 'forro'), cx([-HX, 0.02, Z1 + PE], [HX, 5.4, Z2], 'piso'), cx([-HX, 0, Z1 + PE], [HX, 0.1, Z1 + PE + 0.04], 'aco'), cx([-HX, 0, Z2 - 0.04], [HX, 0.1, Z2], 'aco')], t = [];
  for (const [z0, z1] of [[Z1, Z1 + PE], [Z2, Z3]]) {
    r.push(cx([-HX, 0, z0], [HX, 0.1, z0 + 0.05], 'aco'), cx([-HX, 0, z1 - 0.05], [HX, 0.1, z1], 'aco'));
    for (let x = -HX; x <= HX - 0.03; x += 0.6) r.push(cx([x, 0, z0], [x + 0.05, 0.1, z1], 'aco')); r.push(cx([HX - 0.05, 0, z0], [HX, 0.1, z1], 'aco'));
    // contraventamento em fita, nos dois panos das pontas
    for (const [a, b] of [[-HX, -HX + 2.4], [HX - 2.4, HX]]) { const c = (a + b) / 2, m = (z0 + z1) / 2, L = Math.hypot(b - a, z1 - z0), g = Math.atan2(z1 - z0, b - a) * 180 / Math.PI; for (const q of [-g, g]) r.push(cx([c - L / 2, -0.025, m - 0.05], [c + L / 2, -0.01, m + 0.05], 'fita', { rot: [0, q, 0] })); }
    for (let y = 0.6; y < 5.4; y += 0.6) for (const x of [-HX, HX - 0.1]) r.push(cx([x, y, z0], [x + 0.1, y + 0.05, z1], 'aco'));
  }
  // tesoura da frente e telha
  for (const d of [-1, 1]) { r.push(cx([0, 0, CUM - 0.1], [d * LA, 0.1, CUM], 'aco', { rot: [0, d * INCL, 0], pivo: [0, 0, CUM] }), cx([0, -0.35, CUM + 0.01], [d * (LA + 0.05), 6, CUM + 0.12], 'telha', { rot: [0, d * INCL, 0], pivo: [0, 0, CUM] })); }
  for (const x of [-2.8, -1.4, 0, 1.4, 2.8]) { const h = CUM - (CUM - Z3) * Math.abs(x) / (HX + 0.5) - 0.08; r.push(cx([x - 0.03, 0.01, Z3], [x + 0.03, 0.09, h], 'aco')); }
  // ancoragens nas pontas dos painéis: chapa dobrada, chumbador e porca
  for (const [x, d] of [[-HX + 0.05, 1], [-HX + 2.35, -1], [HX - 2.35, 1], [HX - 0.05, -1]]) { r.push(cx([x, -0.06, Z1], [x + d * 0.2, 0.02, Z1 + 0.05], 'hold'), cx([x, -0.06, Z1], [x + d * 0.035, 0.02, Z1 + 0.62], 'hold')); t.push(cil([x + d * 0.12 - 0.025, -0.045, 0.02], [x + d * 0.12 + 0.025, 0.005, Z1 + 0.26], 0.025, 2, 'hold'), cil([x + d * 0.12 - 0.05, -0.07, Z1 + 0.05], [x + d * 0.12 + 0.05, 0.03, Z1 + 0.11], 0.05, 2, 'hold')); }
  return { r, t };
})();
const preta = await desenhada('<rect width="1024" height="1024" fill="#000"/>', 64);
// o plano da fumaça cobre o quadro inteiro, logo atrás da frente da casa
const plano = (() => { const k = Math.tan(camera.abre * Math.PI / 360) * (42 + 0.4), a = W / H; return [[(-a + camera.desvio[0]) * k, (-1 + camera.desvio[1]) * k + 3], [(a + camera.desvio[0]) * k, (1 + camera.desvio[1]) * k + 3]]; })();
const cena = f => { const i = Math.round(f); return { texturas: { ...texturas('aco'), fumaca: preta }, vivas: { fumaca: join(QUADROS, '29-vento', `${String(i).padStart(4, '0')}.jpg`) }, materiais, caixas: [...base.r, cx([plano[0][0], 0.4, plano[0][1]], [plano[1][0], 0.401, plano[1][1]], 'fumaca', { gira: 3 })], cilindros: base.t, camera,
  luzes: [refletor([-15, -19, 15], [0, 0, 3], 5, 5, neutro(118)), refletor([17, 3, 11], [0, 0, 4], 3, 6, frio(70))], ceu: [[0.05, 0.052, 0.058], [0.14, 0.15, 0.17]], fundo: [0, 0, 0], exposicao: 1.1, contraste: 1.06, teto: 6 }; };

const p2 = (x, z) => projetar(camera, [x, -0.06, z], W, H), [ax, az] = p2(-HX + 0.1, Z1 + 0.35), [bx] = p2(HX - 0.1, Z1 + 0.35);
await produzir({
  nome: '29-steel-frame-aguenta-vento-forte', w: W, h: H, dpr: DPR, dur, filme: { cena, amostras: 64, lado: 1024 },
  html: `<i class="veu" style="top:0;height:675px;right:auto;width:640px;background:linear-gradient(90deg,rgba(0,0,0,.86) 30%,rgba(0,0,0,.72) 66%,transparent)"></i>
${tituloVivo(['O vento que', 'entra no projeto'], 50, 74)}
<p class="abs kmh" data-t><span id="v">144</span> km/h</p><p class="txt" id="tx" style="top:340px;width:470px;font-size:38px;line-height:1.26"></p>
<svg class="abs" width="${W}" height="${H}"><g id="anc" fill="none" stroke="#fff" stroke-width="5"><rect x="${(ax - 24).toFixed(0)}" y="${(az - 30).toFixed(0)}" width="48" height="60"/><rect x="${(bx - 24).toFixed(0)}" y="${(az - 30).toFixed(0)}" width="48" height="60"/></g></svg>
<p class="txt" id="fim" style="top:484px;width:440px;font-size:38px;line-height:1.26;font-weight:700">Nestes pontos, a parede fica presa à fundação.</p>`,
  css: `.kmh{left:66px;top:222px;font-size:104px;font-weight:300;letter-spacing:-.06em;line-height:1;white-space:nowrap}footer{bottom:42px}`,
  seek: `s=>{const v=${V1}+(${V2 - V1})*vai((s-${MUDA})/1.1);um('#v').textContent=num(v,v<${V1}+.05?1:0);um('#tx').innerHTML=s<${MUDA + 0.5}?'rajada medida na Lapa em dezembro de 2025':'base do cálculo na Grande São Paulo, pela NBR 6123';
    ver('#tx',s<${MUDA + 0.5}?1-sai((s-${MUDA})/.35):sai((s-${MUDA + 0.55})/.5));const k=sai((s-6.2)/.5);ver('#anc',k);ver('#fim',sai((s-6.3)/.6),14)}`,
});
