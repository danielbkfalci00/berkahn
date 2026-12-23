// A norma do Light Steel Frame. Post de 12/03/2027. ABNT NBR 16970, três partes, publicada em 25/05/2022, para edificações de até dois pavimentos.
// Ideia: gabarito. O perfil de aço só segue se passar pelos três quadros, que são as três partes da norma. Cada quadro tem o recorte exato da seção do perfil.
import { cx, frio, impressas, neutro, perfil, produzir, refletor, texturas, vai } from './acervo3d.mjs';
import { tituloVivo } from './video.mjs';

const W = 1080, H = 1350, INI = 0.5, ANDA = 5.6, dur = 9;
const PARTES = ['desempenho da casa', 'projeto estrutural', 'encontro com os outros sistemas'];
// 1 unidade = 5 cm. O perfil corre em x; a seção fica em y (mesa) e z (alma)
const ALMA = 1.8, MESA = 0.8, ENR = 0.28, E = 0.05, FOLGA = 0.05, ZP = 0.85, YP = -MESA / 2, GX = [-3.5, 0.1, 3.7], LARG = 2.5, ALTO = 4.6, GROSSO = 0.34, COMP = 13;
/** Quadro com o recorte da seção: a chapa é montada em volta do furo. */
function quadro(x) {
  const f = FOLGA, y0 = YP - f, z0 = ZP - f, z1 = ZP + ALMA + f, y1 = YP + MESA + f, t = E + 2 * f;
  const furo = (yy, z) => { const y = -yy; return (y > y0 && y < y0 + t && z > z0 && z < z1) || (y > y0 && y < y1 && ((z > z0 && z < z0 + t) || (z > z1 - t && z < z1))) || (y > y1 - t && y < y1 && ((z > z0 && z < z0 + ENR + 2 * f) || (z > z1 - ENR - 2 * f && z < z1))); };
  const ys = [-LARG / 2, -y1, -(y1 - t), -(y0 + t), -y0, LARG / 2], zs = [0, z0, z0 + t, z0 + ENR + 2 * f, z1 - ENR - 2 * f, z1 - t, z1, ALTO], r = [];
  for (let j = 0; j < zs.length - 1; j++) { let c = null; for (let i = 0; i < ys.length; i++) { const cheio = i < ys.length - 1 && !furo((ys[i] + ys[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2); if (cheio && c === null) c = ys[i]; if (!cheio && c !== null) { r.push(cx([x, c, zs[j]], [x + GROSSO, ys[i], zs[j + 1]], 'quadro')); c = null; } } }
  return r;
}
// número na face que olha para a câmera (-x): a textura vai espelhada
const [n1, n2, n3] = await impressas([1, 2, 3].map(n => `<rect width="1024" height="1024" fill="#232324"/><g transform="translate(1024 0) scale(-1 1)"><text x="512" y="868" text-anchor="middle" font-weight="300" font-size="1010" fill="#f4f2ec">${n}</text></g>`));
const materiais = {
  chao: { cor: [0.9, 0.89, 0.865], aspero: 0.9, reflexo: 0.015 }, quadro: { cor: [0.017, 0.017, 0.018], aspero: 0.42, reflexo: 0.045 }, aco: { cor: [1.0, 1.03, 1.07], textura: 'aco', escala: 2.2, aspero: 0.26, reflexo: 0.28 }, rolo: { cor: [0.05, 0.05, 0.052], aspero: 0.4 },
  n1: { textura: 'n1', aspero: 0.42, reflexo: 0.045 }, n2: { textura: 'n2', aspero: 0.42, reflexo: 0.045 }, n3: { textura: 'n3', aspero: 0.42, reflexo: 0.045 },
};
const camera = { olho: [-15.5, -13.5, 8.6], alvo: [0.35, 0, 1.75], abre: 36.5, lente: 0.05, desvio: [0.015, 0.03] };
const PONTA0 = GX[0] - 0.9, PONTA1 = GX[2] + 2.7, ponta = s => PONTA0 + (PONTA1 - PONTA0) * vai((s - INI) / ANDA);
/** Instante em que a ponta cruza cada quadro. */
const passa = GX.map(x => { let s = INI; while (ponta(s) < x + GROSSO && s < dur) s += 0.02; return +s.toFixed(2); });
const cena = f => {
  const p = ponta(f / 30), caixas = [cx([-200, -80, -0.4], [200, 300, 0], 'chao')];
  GX.forEach((x, i) => { caixas.push(...quadro(x), cx([x - 0.003, -0.62, ALTO - 1.62], [x, 0.62, ALTO - 0.38], 'n' + (i + 1), { gira: 3 })); });
  caixas.push(...perfil({ em: [p - COMP, YP, ZP], comp: COMP, w: 0, u: 2, v: 1, alma: ALMA, mesa: MESA, enr: ENR, e: E, vira: -1, extra: { anda: [p, 0, 0] } }));
  return { texturas: { ...texturas('aco'), n1, n2, n3 }, materiais, caixas, camera, luzes: [refletor([-13, -9, 16], [0, 0, 1], 2.6, 2.6, neutro(225)), refletor([6, -16, 7], [0, 0, 1.5], 3, 4, frio(14))], ceu: [[0.6, 0.59, 0.575], [0.67, 0.69, 0.73]], fundo: [0.57, 0.575, 0.585], exposicao: 1.2, contraste: 1.06, teto: 8 };
};

await produzir({
  nome: '27-normas-light-steel-frame-brasil', w: W, h: H, dur, claro: true, filme: { cena, amostras: 72, sub: 2 },
  html: `${tituloVivo(['A norma do Light Steel', 'Frame tem três partes'], 78, 96)}<p class="txt" style="top:300px;right:72px">ABNT NBR 16970, de maio de 2022, para casas de até dois pavimentos</p>
<ol class="lt" style="top:1010px">${PARTES.map((t, i) => `<li><b class="mq">${i + 1}</b><span>${t}</span></li>`).join('')}</ol>`,
  css: `.lt li{padding:7px 0}`,
  seek: `s=>{const P=${JSON.stringify(passa)};todos('.lt li').forEach((e,i)=>ver(e,sai((s-P[i])/.45),14))}`,
});
