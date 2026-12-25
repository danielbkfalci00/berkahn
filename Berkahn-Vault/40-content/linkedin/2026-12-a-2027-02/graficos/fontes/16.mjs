// Selic e juro da casa própria. Post de 15/02/2027. Atualizar SELIC e CREDITO depois do Copom de 27/01/2027.
// Banco Central: Selic meta (SGS 432) e crédito imobiliário para pessoa física, média mensal (SGS 20774).
// Ideia: dois caminhos sobre a mesma régua. A Selic é a passarela de concreto, que sobe e desce em degraus; o juro da casa é o deck de madeira, que corre bem abaixo.
import { cil, cx, desenhada, feita, frio, neutro, produzir, refletor, sai, texturas } from './acervo3d.mjs';
import { projetar } from './cena3d.mjs';
import { tituloVivo } from './video.mjs';

const W = 1080, H = 1350;
// de janeiro de 2025 em diante, um valor por mês (Selic: taxa no fim do mês)
const SELIC = [13.25, 13.25, 14.25, 14.25, 14.75, 15, 15, 15, 15, 15, 15, 15, 15, 15, 14.75, 14.5, 14.5, 14.25, 14.25, 14, 13.75, 13.75, 13.75, 13.75];
const CREDITO = [11.05, 10.02, 10.94, 10.64, 10.76, 10.49, 10.53, 10.49, 10.37, 10.42, 10.34, 10.78, 10.97, 10.68, 11.56, 11.12, 11.23, 11.22, 11.30, 11.28, 11.31, 10.69];
const BASE = 9, Z = 0.74, PASSO = 0.42, X0 = -4.75, INI = 0.35, CADA = 0.13, alt = v => (v - BASE) * Z; // Z: altura de 1 ponto
const camera = { olho: [-6.4, -18, 6.6], alvo: [0.05, 0, 1.9], abre: 42.5, lente: 0.03, desvio: [-0.075, 0.03] };
const concreto = await feita('concreto'), mira = await desenhada(Array.from({ length: 14 }, (_, i) => `<rect y="${(i * 1024 / 14).toFixed(1)}" width="1024" height="${(1024 / 14 + 1).toFixed(1)}" fill="${i % 2 ? '#f1efe9' : '#b4231c'}"/>`).join(''));
const materiais = {
  chao: { cor: [0.9, 0.89, 0.865], aspero: 0.85, reflexo: 0.02 }, concreto: { cor: [0.78, 0.77, 0.76], textura: 'concreto', escala: 2.4, aspero: 0.85, reflexo: 0.02, relevo: 1.1, varia: 0.08, bisel: 0.018 },
  madeira: { cor: [0.95, 0.88, 0.81], textura: 'carvalho', escala: 2.6, aspero: 0.4, reflexo: 0.04, varia: 0.24, bisel: 0.012 }, aco: { cor: [0.045, 0.045, 0.047], aspero: 0.4, reflexo: 0.05 }, mira: { textura: 'mira', aspero: 0.5 },
};
const cresce = (i, s) => sai((s - INI - i * CADA) / 0.7);
const cena = f => {
  const s = f / 30, caixas = [cx([-200, -60, -0.4], [200, 400, 0], 'chao'), cx([X0 - 0.5, 0.5, 0], [X0 - 0.38, 0.62, alt(16)], 'mira', { gira: 3 })], cilindros = [];
  const poste = (x, y, h) => { if (h > 0.02) cilindros.push(cil([x - 0.028, y - 0.028, 0], [x + 0.028, y + 0.028, h], 0.028, 2, 'aco')); };
  SELIC.forEach((v, i) => { const k = cresce(i, s), h = alt(v) * k, x = X0 + i * PASSO; if (k <= 0) return; caixas.push(cx([x + 0.006, 0.35, h - 0.2], [x + PASSO - 0.006, 1.75, h], 'concreto', { anda: [0, 0, h] })); poste(x + PASSO / 2, 0.5, h - 0.2); poste(x + PASSO / 2, 1.6, h - 0.2); });
  CREDITO.forEach((v, i) => { const k = cresce(i, s), h = alt(v) * k, x = X0 + i * PASSO; if (k <= 0) return; for (const q of [0, 1]) caixas.push(cx([x + q * PASSO / 2 + 0.006, -1.5, h - 0.09], [x + (q + 1) * PASSO / 2 - 0.006, -0.35, h], 'madeira', { uv: (i * 2 + q) * 0.37 % 1 })); caixas.push(cx([x, -1.36, h - 0.2], [x + PASSO, -1.26, h - 0.09], 'aco'), cx([x, -0.6, h - 0.2], [x + PASSO, -0.5, h - 0.09], 'aco')); if (i % 2 === 0) { poste(x + PASSO / 2, -1.31, h - 0.2); poste(x + PASSO / 2, -0.55, h - 0.2); } });
  return { texturas: { ...texturas('carvalho'), concreto, mira }, materiais, caixas, cilindros, camera, luzes: [refletor([10, -11, 13], [0, 0, 1], 3, 3, neutro(118)), refletor([-12, -4, 8], [0, 0, 1], 3, 4, frio(7))], ceu: [[0.66, 0.65, 0.63], [0.74, 0.76, 0.8]], fundo: [0.66, 0.67, 0.685], exposicao: 1.28, contraste: 1.06, teto: 8 };
};
const regua = [10, 12, 14].map(v => { const [x, y] = projetar(camera, [X0 - 0.5, 0.5, alt(v)], W, H); return `<p class="abs rg" data-t style="left:${x - 90}px;top:${y - 24}px">${v}%</p>`; }).join('');

await produzir({
  nome: '16-selic-2027-financiamento-construcao', w: W, h: H, dur: 8.2, claro: true, filme: { cena, amostras: 72, sub: 2 },
  html: `${tituloVivo(['Quem financia a obra', 'não paga a Selic'], 78, 104)}<p class="txt" style="top:318px"><span id="mes">dezembro de 2026</span></p>${regua}
<div class="abs tx" id="t1" style="left:72px"><p class="n" data-t></p><p class="q" data-t>Selic, no concreto</p></div><div class="abs tx" id="t2" style="left:540px"><p class="n" data-t></p><p class="q" data-t>crédito imobiliário até<br>outubro, na madeira</p></div>
<p class="txt fonte" style="top:1190px">Banco Central. Taxas ao ano.</p>`,
  css: `.rg{width:86px;text-align:right;font-size:34px;font-weight:500;letter-spacing:-.03em;color:#5f5d57}.tx{top:952px}.n{font-size:118px;font-weight:300;letter-spacing:-.06em;line-height:1;white-space:nowrap}.q{font-size:38px;font-weight:500;letter-spacing:-.03em;margin-top:14px;line-height:1.24}.fonte{font-size:34px;color:#5f5d57}`,
  seek: `s=>{const S=${JSON.stringify(SELIC)},C=${JSON.stringify(CREDITO)},M=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'],i=Math.max(0,Math.min(S.length-1,Math.floor((s-${INI}-.2)/${CADA})));
    um('#t1 .n').textContent=num(S[i],2)+'%';um('#t2 .n').textContent=num(C[Math.min(i,C.length-1)],2)+'%';um('#mes').textContent=M[i%12]+' de '+(2025+Math.floor(i/12))}`,
});
