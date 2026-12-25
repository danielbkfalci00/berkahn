// O que tem dentro da parede. Post de 05/03/2027. Artigo anatomia-parede-steel-frame: seis camadas, parede externa de 12 a 20 cm.
// Ideia: a fachada branca se abre camada por camada, em degraus, até sobrar o drywall. Espessuras quase em escala: membrana e placas engrossadas para aparecer.
import { cx, feita, neutro, produzir, refletor, sorteio, texturas, vai } from './acervo3d.mjs';
import { projetar } from './cena3d.mjs';
import { tituloVivo } from './video.mjs';

const W = 1080, H = 1350;
// unidade: 10 cm. A fachada olha para -y; x cresce para a direita; a parede tem 10 x 8,2 de face
const L = 10, ALTO = 5.5, X0 = -L / 2;
const CAMADAS = [ // nome, y da face de fora, espessura, onde termina quando a parede está aberta
  { nome: 'acabamento', y: 0, e: 0.2, fim: 1.75 }, { nome: 'membrana', y: 0.21, e: 0.035, fim: 3.25 }, { nome: 'placa de OSB', y: 0.25, e: 0.16, fim: 4.85 },
  { nome: 'lã', y: 0.46, e: 0.78, fim: 6.55 }, { nome: 'perfil de aço', y: 0.42, e: 0.9, fim: 8.15 }, { nome: 'drywall', y: 1.33, e: 0.15, fim: 10 }];
const INI = 0.7, CADA = 0.62, DURA = 1.0;
const fimDe = (i, s) => (i === 5 ? L : L - (L - CAMADAS[i].fim) * vai((s - INI - i * CADA) / DURA));
const camera = { olho: [-10.6, -14.6, 6.4], alvo: [0.0, 0.6, 2.6], abre: 39.2, lente: 0.03, desvio: [-0.045, -0.052] };
const materiais = {
  chao: { cor: [0.9, 0.89, 0.865], aspero: 0.9, reflexo: 0.015 }, tinta: { cor: [0.93, 0.92, 0.89], textura: 'reboco', escala: 3.4, aspero: 0.9, reflexo: 0.02, relevo: 1.3 }, cimenticia: { cor: [0.92, 0.92, 0.92], textura: 'cimenticia', escala: 3, aspero: 0.9 },
  membrana: { cor: [0.035, 0.037, 0.042], aspero: 0.55, reflexo: 0.045 }, osb: { textura: 'osb', escala: 4.6, aspero: 0.8, reflexo: 0.03, relevo: 0.7 }, la: { cor: [1, 0.96, 0.84], textura: 'la', escala: 3.2, aspero: 1, reflexo: 0, relevo: 2.4 },
  aco: { cor: [1.0, 1.03, 1.07], textura: 'aco', escala: 2.4, aspero: 0.28, reflexo: 0.25, bisel: 0.01 }, drywall: { cor: [0.9, 0.885, 0.86], textura: 'gesso', escala: 3, aspero: 0.9, reflexo: 0.015 }, parafuso: { cor: [0.12, 0.12, 0.12], aspero: 0.5 },
};
const cena = f => {
  const s = f / 30, caixas = [cx([-200, -60, -0.5], [200, 400, 0], 'chao')], fim = CAMADAS.map((_, i) => X0 + fimDe(i, s)), r = sorteio(4);
  const face = (i, m, y, e, z1 = ALTO) => { if (fim[i] - X0 > 0.02) caixas.push(cx([X0, y, 0], [fim[i], y + e, z1], m)); };
  face(0, 'tinta', 0, 0.05); face(0, 'cimenticia', 0.05, 0.15); face(1, 'membrana', 0.21, 0.035, ALTO - 0.004); face(2, 'osb', 0.25, 0.16, ALTO - 0.008);
  // estrutura: guias e montantes a cada 40 cm, com a lã entre eles
  const xa = fim[4], xl = fim[3];
  for (const z of [0, ALTO - 0.03]) caixas.push(cx([X0, 0.42, z], [xa, 1.32, z + 0.03], 'aco'));
  for (const z of [0, ALTO - 0.36]) caixas.push(cx([X0, 0.42, z], [xa, 0.445, z + 0.36], 'aco'));
  for (let k = 0; k <= 5; k++) {
    const x = X0 + 0.02 + k * 1.72; if (x > xa - 0.05) continue;
    const c = Math.min(0.4, xa - x);
    caixas.push(cx([x, 0.43, 0.03], [x + 0.03, 1.31, ALTO - 0.03], 'aco'), cx([x, 0.43, 0.03], [x + c, 0.455, ALTO - 0.03], 'aco'), cx([x, 1.285, 0.03], [x + c, 1.31, ALTO - 0.03], 'aco')); if (c > 0.38) caixas.push(cx([x + 0.375, 0.43, 0.03], [x + 0.4, 0.57, ALTO - 0.03], 'aco'));
    const a = x + 0.05, b = Math.min(x + 1.7, xl); if (b - a > 0.03) caixas.push(cx([a, 0.52, 0.04], [b, 1.27, ALTO - 0.05], 'la', { uv: r() }));
  }
  caixas.push(cx([X0, 1.33, 0], [X0 + L, 1.48, ALTO], 'drywall'));
  return { texturas: { ...texturas('cimenticia', 'osb', 'la', 'aco', 'gesso'), reboco }, materiais, caixas, camera, luzes: [refletor([-3, -15, 17], [0, 0, 2], 2.4, 2.4, neutro(300)), refletor([-15, -5, 6], [-4, 0.7, 2.4], 3, 4, neutro(7))], ceu: [[0.6, 0.59, 0.575], [0.67, 0.69, 0.72]], fundo: [0.57, 0.575, 0.585], exposicao: 1.2, contraste: 1.06, teto: 8 };
};
const reboco = await feita('reboco');
const px = (x, y, z) => projetar(camera, [x, y, z], W, H);
// número de cada camada, na frente da própria faixa
const ORDEM = [0, 1, 2, 3, 4, 5], centro = [0.88, 2.5, 4.05, 5.9, 7.1, 9.3], fundoY = [0, 0.21, 0.25, 0.52, 0.43, 1.33];
const marcas = ORDEM.map(i => { const [x, y] = px(X0 + centro[i], fundoY[i], 3.1); return `<b class="mq mk" data-i="${i}" style="left:${(x - 35).toFixed(0)}px;top:${(y - 35).toFixed(0)}px;width:70px;height:70px;font-size:40px">${i + 1}</b>`; }).join('');

await produzir({
  nome: '26-anatomia-parede-steel-frame', w: W, h: H, dur: 8.8, claro: true, filme: { cena, amostras: 72, sub: 2 },
  html: `${tituloVivo(['O que tem dentro', 'da parede'], 78, 112)}${marcas}
<ol class="abs nomes">${CAMADAS.map((c, i) => `<li data-t data-i="${i}"><b class="mq">${i + 1}</b><span>${c.nome}</span></li>`).join('')}</ol>
<p class="txt" id="cm" style="top:1176px;font-weight:700">Pronta, a parede externa fica com 12 a 20 cm.</p>`,
  css: `.mk{position:absolute}.nomes{left:72px;right:72px;top:1034px;display:grid;grid-template-columns:repeat(3,auto);justify-content:space-between;gap:16px 20px;list-style:none}.nomes li{display:flex;align-items:center;gap:16px;font-size:36px;font-weight:500;letter-spacing:-.03em;white-space:nowrap}.nomes .mq{width:52px;height:52px;font-size:32px}`,
  seek: `s=>{todos('.mk').forEach((e,i)=>{const t=i===0?.9:${INI}+(i-1)*${CADA}+${DURA}*.62;const k=sai((s-t)/.4);e.style.opacity=k;e.style.transform='scale('+(.6+.4*k)+')'});todos('.nomes li').forEach((e,i)=>{const t=i===0?.9:${INI}+(i-1)*${CADA}+${DURA}*.62;ver(e,sai((s-t)/.4))});
    const t=${(INI + 5 * CADA + DURA + 0.2).toFixed(2)};ver('#cm',sai((s-t)/.6),16)}`,
});
