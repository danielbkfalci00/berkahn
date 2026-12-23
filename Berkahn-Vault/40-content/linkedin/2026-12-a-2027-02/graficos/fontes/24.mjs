// Fogo: quanto tempo a parede segura. Post de 26/01/2027. ABNT NBR 14432: 30 minutos de referência para casa de até dois pavimentos; até 750 m² pode haver dispensa.
// Ideia: a parede cortada no topo, com o incêndio de um lado e a casa quieta do outro, enquanto os 30 minutos passam.
// Camadas ilustrativas: o projeto define cada parede. O fogo é simulado em fluido.mjs e entra na cena como luz.
import { join } from 'node:path';
import { clamp, cx, desenhada, sorteio, frio, produzir, refletor, sai, texturas } from './acervo3d.mjs';
import { projetar, QUADROS } from './cena3d.mjs';
import { simular } from './fluido.mjs';
import { tituloVivo } from './video.mjs';

const W = 1080, H = 1350, dur = 8.6, N = Math.ceil(dur * 30) + 1, ATRASO = 47;
const pega = s => sai(clamp((s + 0.25) / 1.6)); // o fogo pega no primeiro segundo e meio
await simular('24-fogo', { w: 288, h: 480, quadros: N + ATRASO, passos: 3, aquece: 120, escala: 2, regra: i => ({ dt: 1 / 62, fonte: 'chama', sobe: 3.3, gira: 0.02, aberto: 1.1, de: 0.04, ate: 0.96, forte: 1, ganho: 1.5, jacobi: 40 }) });

// unidade: 10 cm. Espessura em x (fogo em x < 0), comprimento em y, corte no topo em z = 0
const CAM = { olho: [-2.1, -5.0, 5.3], alvo: [0.5, 2.1, -0.95], abre: 33.5, lente: 0.06, desvio: [0.15, 0.015] };
CAM.foco = Math.hypot(...[0.7, 0.9, 0].map((v, i) => v - CAM.olho[i])) * 0.985;
const materiais = {
  gesso: { cor: [0.86, 0.85, 0.83], textura: 'gesso', escala: 2.2, aspero: 0.9, reflexo: 0.015, relevo: 0.6, bisel: 0.012 }, cartao: { cor: [0.74, 0.71, 0.66], aspero: 0.9, reflexo: 0.015 }, la: { cor: [1, 0.95, 0.8], textura: 'la', escala: 1.7, aspero: 1, reflexo: 0, relevo: 2.6 },
  aco: { cor: [1.0, 1.03, 1.07], textura: 'aco', escala: 1.3, aspero: 0.28, reflexo: 0.27, bisel: 0.006 }, fogoA: { tipo: 'chama', textura: 'fogoA', brilha: [2.5, 2.1, 1.6] }, fogoB: { tipo: 'chama', textura: 'fogoB', brilha: [1.9, 1.5, 1.1] }, brasa: { tipo: 'luz', brilha: [9, 3.4, 0.7] }, chao: { cor: [0.03, 0.03, 0.03], aspero: 0.8 },
};
const parede = (() => {
  const r = [], Y0 = 0, Y1 = 26, Z0 = -9;
  for (const [a, b] of [[0, 0.125], [0.131, 0.256], [1.166, 1.291], [1.297, 1.422]]) { r.push(cx([a + 0.006, Y0, Z0], [b - 0.006, Y1, 0], 'gesso')); for (const c of [a, b - 0.006]) r.push(cx([c, Y0 - 0.001, Z0], [c + 0.006, Y1, 0.001], 'cartao')); }
  r.push(cx([0.262, Y0 + 0.004, Z0], [1.16, Y1, -0.3], 'la'));
  for (let y = 1.25; y < Y1; y += 4) r.push(cx([0.258, y, Z0], [1.162, y + 0.018, -0.02], 'aco'), cx([0.258, y, Z0], [0.276, y + 0.4, -0.02], 'aco'), cx([1.144, y, Z0], [1.162, y + 0.4, -0.02], 'aco'), cx([0.258, y + 0.382, Z0], [0.4, y + 0.4, -0.02], 'aco'), cx([1.02, y + 0.382, Z0], [1.162, y + 0.4, -0.02], 'aco'));
  return r;
})();
const treme = (i, a) => 1 + 0.16 * Math.sin(i * 0.83 + a) + 0.12 * Math.sin(i * 1.71 + a * 2.3) + 0.08 * Math.sin(i * 3.1 + a);
const preta = await desenhada('<rect width="1024" height="1024" fill="#000"/>', 64);
const quadroFogo = i => join(QUADROS, '24-fogo', `${String(i).padStart(4, '0')}.jpg`);
const brasas = (() => { const r = sorteio(12); return Array.from({ length: 46 }, () => ({ x: -0.25 - r() * 3.4, y: -1.6 + r() * 6, fase: r() * 4, vida: 1.3 + r() * 1.6, sobe: 6 + r() * 3.4, r: 0.012 + r() * 0.016 })); })();
const cena = f => {
  const i = Math.round(f), k = pega(i / 30);
  const caixas = [...parede, cx([-3.9, 2.3, -7.8 - 5 * (1 - k)], [-0.01, 2.31, 0.5 - 5 * (1 - k)], 'fogoA', { gira: 3 }), cx([-5.8, 6.2, -10 - 6 * (1 - k)], [-0.01, 6.21, 0.6 - 6 * (1 - k)], 'fogoB', { gira: 3 }), cx([-4.4, -0.5, -8.4 - 4 * (1 - k)], [-0.5, -0.49, -1.2 - 4 * (1 - k)], 'fogoB', { gira: 3 })];
  const esferas = brasas.map(b => { const t = ((i / 30 + b.fase) % b.vida) / b.vida; return { c: [b.x + 0.35 * Math.sin(t * 9 + b.fase * 5) * t, b.y, -6 + t * b.sobe], r: b.r * (1 - t) * k + 0.0005, m: 'brasa' }; });
  return { esferas, texturas: { ...texturas('gesso', 'la', 'aco'), fogoA: preta, fogoB: preta }, vivas: { fogoA: quadroFogo(i), fogoB: quadroFogo(i + ATRASO) }, materiais, caixas, camera: CAM,
    luzes: [refletor([-2.6, 1.6, -0.6], [0, 1.8, -0.4], 3.4, 2.2, [16, 5.0, 1.0].map(v => v * k * treme(i, 0))), refletor([-3.4, 8, 0.6], [0, 7, -0.4], 5, 3, [13, 3.9, 0.75].map(v => v * k * treme(i, 2.1))), refletor([4.4, -1.2, 4.2], [0.8, 1.4, 0], 2.2, 2.2, frio(15)), refletor([2.4, -4.6, 1.6], [0.7, 0, -0.6], 1.4, 1.4, frio(2.6))],
    ceu: [[0.006, 0.007, 0.01], [0.022, 0.028, 0.042]], fundo: [0, 0, 0], exposicao: 1.08, contraste: 1.06, teto: 6 };
};
const alvos = [[1.3, 3.1, 0], [0.74, 2.5, -0.3], [0.19, 1.45, 0]].map(p => projetar(CAM, p, W, H)), camadas = ['placas de gesso', 'lã e aço', 'placas de gesso'];
const LX = 752, LY = [372, 442, 512];

await produzir({
  nome: '24-steel-frame-fogo-incendio', dur, capaEm: 5.7, filme: { cena, amostras: 90, saltos: 7 },
  html: `<i class="veu" style="top:0;height:430px;background:linear-gradient(180deg,rgba(0,0,0,.78),transparent)"></i><i class="veu" style="top:760px;height:590px;background:linear-gradient(180deg,transparent,rgba(0,0,0,.93) 46%)"></i>
${tituloVivo(['Quanto tempo a parede', 'segura o fogo'], 78, 98)}
<svg class="abs" width="${W}" height="${H}">${alvos.map(([x, y], i) => `<g class="fio"><path d="M${x.toFixed(0)} ${y.toFixed(0)}L${LX - 26} ${LY[i]}" stroke="#fff" stroke-width="5" fill="none"/><rect x="${(x - 9).toFixed(0)}" y="${(y - 9).toFixed(0)}" width="18" height="18" fill="#fff"/></g>`).join('')}</svg>
${camadas.map((c, i) => `<p class="abs cam" data-t style="left:${LX}px;top:${LY[i] - 27}px">${c}</p>`).join('')}
<p class="abs min" data-t><span id="n">30</span> minutos</p>
<p class="txt" id="ref" style="top:1064px;right:72px">É a referência da norma para a estrutura de uma casa de até dois pavimentos.</p><p class="txt fonte" style="top:1176px">NBR 14432. O projeto define cada parede.</p>`,
  css: `.cam{font-size:36px;font-weight:500;letter-spacing:-.025em;white-space:nowrap}.min{left:66px;top:918px;font-size:132px;font-weight:300;letter-spacing:-.06em;line-height:1;white-space:nowrap}.fonte{font-size:34px;color:#aaa69f}`,
  seek: `s=>{um('#n').textContent=Math.round(30*clamp((s-1)/4.4));todos('.fio').forEach((e,i)=>e.style.opacity=sai((s-1.4-(2-i)*.5)/.5));todos('.cam').forEach((e,i)=>ver(e,sai((s-1.5-(2-i)*.5)/.5)));ver('#ref',sai((s-5.5)/.6),16)}`,
});
