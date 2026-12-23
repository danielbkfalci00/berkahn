// Quanto chove em São Paulo. Post de 15/01/2027. INMET, normal climatológica de 1991 a 2020, Mirante de Santana.
// Ideia: a água de verdade. Doze vasos retos de vidro, cada um com a altura de água que cai naquele mês, em escala: 292 mm em janeiro.
import sharp from 'sharp';
import { cil, cx, feita, frio, produzir, refletor, sorteio, vai } from './acervo3d.mjs';
import { projetar } from './cena3d.mjs';
import { tituloVivo } from './video.mjs';

const W = 1080, H = 1350;
const MM = [292.1, 257.7, 229.1, 87.0, 66.3, 59.7, 48.4, 32.3, 83.3, 127.2, 143.9, 231.3], NOMES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const PASSO = 0.4216, LARG = 0.3, ALTO = 3.12, VID = 0.011; // unidade: 100 mm, a mesma da chuva
const centro = i => (i - 5.5) * PASSO, comeca = i => 0.35 + i * 0.2, DURA = 1.25, nivel = (i, s) => MM[i] / 100 * vai((s - comeca(i)) / DURA);

const camera = { olho: [0, -16, 2.85], alvo: [0, 0, 1.86], abre: 25.7, lente: 0.085 }, concreto = await feita('concreto');
// a vista da janela: São Paulo em dia fechado, do banco de imagens, fora de foco
const vista = await sharp('Docs/banco-imagens/capas-blog/20-pautas-2026-09/normas-light-steel-frame-brasil/scenario-05.webp').extract({ left: 0, top: 0, width: 930, height: 1024 }).modulate({ saturation: 0.42, brightness: 0.92 }).tint({ r: 198, g: 208, b: 222 }).resize(1024, 1024, { fit: 'fill' }).blur(5).png().toBuffer();
const materiais = {
  mesa: { cor: [0.5, 0.5, 0.49], textura: 'concreto', escala: 2.6, aspero: 0.42, reflexo: 0.05, relevo: 0.8, bisel: 0.03 }, vista: { tipo: 'luz', cor: [1, 1, 1], textura: 'vista', brilha: [1.06, 1.08, 1.1] },
  vidro: { tipo: 'vidro', cor: [0.97, 0.985, 0.98], reflexo: 0.05 }, base: { tipo: 'solido', cor: [0.86, 0.95, 0.94], escala: 0.5, indice: 1.5 }, pingo: { tipo: 'luz', brilha: [0.5, 0.62, 0.7] },
  chuva: { tipo: 'luz', brilha: [0.5, 0.55, 0.6] }, trevas: { cor: [0.02, 0.021, 0.023], aspero: 1, reflexo: 0 },
};
// a água guarda um pouco de luz própria, para se ler contra o céu escuro; no fim, só janeiro e fevereiro continuam acesos
const agua = k => ({ tipo: 'solido', cor: [0.5, 0.74, 0.82].map(v => v * (1 - 0.3 * (1 - k))), escala: 0.6, indice: 1.33, brilha: [0.24, 0.4, 0.48].map(v => v * k) });
const riscos = (() => { const r = sorteio(77); return Array.from({ length: 150 }, () => ({ x: (r() - 0.5) * 11, y: 1.4 + r() * 4.6, z: r() * 11, v: 9 + r() * 4, l: 0.22 + r() * 0.3 })); })();
const cena = f => {
  const s = f / 30, cilindros = [], apaga = 1 - 0.86 * vai((s - 4.6) / 0.7), caixas = [cx([-9, -2.3, -3.6], [9, 1.1, 0], 'mesa'), cx([-4.9, 7, -1.6], [4.9, 7.1, 9.6], 'vista', { gira: 3 }), cx([-14, 7.2, -6], [14, 7.3, 16], 'trevas')];
  for (const c of riscos) { const z = 11 - ((11 - c.z + c.v * s) % 11.4); caixas.push(cx([c.x, c.y, z], [c.x + 0.011, c.y + 0.011, z + c.l], 'chuva')); }
  for (let i = 0; i < 12; i++) {
    const x0 = centro(i) - LARG / 2, x1 = x0 + LARG, y0 = -LARG / 2, y1 = LARG / 2, h = nivel(i, s);
    caixas.push(cx([x0, y0, 0.001], [x1, y1, 0.05], 'base'), cx([x0, y0, 0.05], [x0 + VID, y1, ALTO], 'vidro'), cx([x1 - VID, y0, 0.05], [x1, y1, ALTO], 'vidro'), cx([x0 + VID, y0, 0.05], [x1 - VID, y0 + VID, ALTO], 'vidro'), cx([x0 + VID, y1 - VID, 0.05], [x1 - VID, y1, ALTO], 'vidro'));
    if (h > 0.004) caixas.push(cx([x0 + VID + 0.001, y0 + VID + 0.001, 0.052], [x1 - VID - 0.001, y1 - VID - 0.001, 0.052 + h], i < 2 ? 'agua' : 'aguaB'));
    // fio de água que cai enquanto o vaso enche
    const r = sorteio(31 + i * 7);
    if (s > comeca(i) - 0.3 && s < comeca(i) + DURA * 0.95) for (let k = 0; k < 30; k++) {
      const nasce = comeca(i) - 0.42 + k * 0.05 + r() * 0.03, dx = (r() - 0.5) * 0.13, dy = (r() - 0.5) * 0.13, raio = 0.005 + r() * 0.005, t = s - nasce, z = 5.6 - 4.2 * t - 7.5 * t * t, comp = 0.05 + 0.016 * (4.2 + 15 * t);
      if (t > 0 && nasce < comeca(i) + DURA * 0.74 && z > 0.06 + h) cilindros.push(cil([centro(i) + dx - raio, dy - raio, z], [centro(i) + dx + raio, dy + raio, z + comp], raio, 2, 'pingo'));
    }
  }
  return { texturas: { concreto, vista }, materiais: { ...materiais, agua: agua(1), aguaB: agua(apaga) }, caixas, cilindros, camera, luzes: [refletor([-4.4, -5.2, 8.4], [0, 0, 0.6], 2.4, 1.8, frio(11))], ceu: [[0.04, 0.042, 0.046], [0.2, 0.215, 0.24]], fundo: [0.05, 0.05, 0.055], exposicao: 1.05, contraste: 1.06, teto: 6 };
};

const px = (x, z) => projetar(camera, [x, -LARG / 2, z], W, H), chao = px(0, 0)[1];
const colunas = MM.map((v, i) => { const [x, y] = px(centro(i), v / 100 + 0.05); return `<p class="abs v" data-t data-i="${i}" style="left:${x - 60}px;top:${y - 56}px">${Math.round(v)}</p><p class="abs m" data-t data-i="${i}" style="left:${x - 60}px;top:${chao + 34}px">${NOMES[i]}</p>`; }).join('');

await produzir({
  nome: '18-obra-epoca-de-chuva-steel-frame', w: W, h: H, dur: 8.6, filme: { cena, amostras: 90, sub: 3, saltos: 12 },
  html: `${tituloVivo(['Quanto chove', 'em São Paulo'], 78, 112)}<p class="txt" style="top:336px">Média de cada mês, em milímetros</p>${colunas}
<p class="txt" id="terco" style="top:1116px;font-size:36px;font-weight:700">Janeiro e fevereiro somam um terço da chuva do ano.</p><p class="txt fonte" id="fonte" style="top:1172px">INMET, média de 1991 a 2020</p>`,
  css: `.v,.m{width:120px;text-align:center;font-size:34px;letter-spacing:-.04em;font-weight:600}.m{font-weight:500}.fonte{font-size:34px;color:#c9ccd0}`,
  seek: `s=>{todos('.v').forEach((e,i)=>{const k=faixa(s,.35+i*.2+.75,.35+i*.2+1.25);ver(e,k*(i>1?1-.72*sai((s-4.6)/.6):1))});todos('.m').forEach((e,i)=>{e.style.opacity=i>1?1-.6*sai((s-4.6)/.6):1;e.style.fontWeight=i<2&&s>4.6?700:500});
    ver('#terco',sai((s-4.7)/.6),16)}`,
});
