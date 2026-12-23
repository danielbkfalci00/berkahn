// Terremoto. Post de 26/02/2027. Teste CFS10, UC San Diego e Johns Hopkins, junho de 2025: 10 andares em perfis de aço formados a frio, 18 simulações de intensidade crescente, três delas no nível MCE ou acima.
// Ideia: o prédio na mesa que treme. Cada tremor marca um quadrado; os três do nível máximo ficam no fim, porque a intensidade foi crescente. O balanço está ampliado para se ver.
import { cil, clamp, cx, frio, neutro, produzir, refletor, sorteio, texturas } from './acervo3d.mjs';
import { tituloVivo } from './video.mjs';

const ANDARES = 10, PE = 0.98, LX = 3.6, LY = 2.7, N = 18, INI = 0.5, dur = 9.6; // unidade: 3 m por andar, em escala de maquete
// começo e duração de cada tremor: os três últimos são mais longos
const T = (() => { const r = []; let t = INI; for (let i = 0; i < N; i++) { const d = i < 15 ? 0.27 : 0.78; r.push([t, d]); t += d; } return r; })(), PARA = T.at(-1)[0] + T.at(-1)[1];
const forca = i => (i < 15 ? 0.1 + 0.3 * (i / 14) : 1);
/** Deslocamento da mesa e do topo no instante s. */
const mexe = s => {
  let base = 0, topo = 0, topo2 = 0;
  T.forEach(([a, d], i) => { const u = (s - a) / d; if (u < 0 || u > 1.6) return; const env = Math.sin(Math.PI * clamp(u / 1.6)) ** 1.2 * forca(i); base += env * 0.17 * Math.sin(s * 34 + i); topo += env * 0.95 * Math.sin(s * 15.5 + i * 1.7); topo2 += env * 0.28 * Math.sin(s * 39 + i); });
  return { base, topo, topo2 };
};
const desloca = (s, a) => { const m = mexe(s), k = a / ANDARES; return m.base + m.topo * k ** 1.25 + m.topo2 * Math.sin(k * Math.PI * 1.5); };
const camera = { olho: [10.5, -23, 7.4], alvo: [0.15, 0, 4.35], abre: 46.5, desvio: [-0.27, 0.03] };
const materiais = {
  chao: { cor: [0.4, 0.405, 0.415], aspero: 0.9, reflexo: 0.02 }, mesa: { cor: [0.05, 0.052, 0.057], aspero: 0.42, reflexo: 0.06, bisel: 0.03 }, laje: { cor: [0.86, 0.85, 0.83], aspero: 0.8, bisel: 0.01 }, aco: { cor: [0.62, 0.65, 0.69], aspero: 0.34, reflexo: 0.2 },
  placa: { cor: [0.8, 0.72, 0.5], textura: 'osb', escala: 2.4, aspero: 0.85, varia: 0.2 }, gesso: { cor: [0.88, 0.87, 0.85], aspero: 0.85, varia: 0.08 }, pistao: { tipo: 'metal', cor: [0.7, 0.7, 0.72], aspero: 0.25 }, faixa: { cor: [0.95, 0.66, 0.05], aspero: 0.6 },
};
const r0 = sorteio(17), fecha = Array.from({ length: ANDARES }, () => Array.from({ length: 26 }, () => r0()));
const cena = f => {
  const s = f / 30, b = desloca(s, 0), caixas = [cx([-300, -60, -1.4], [300, 500, -0.9], 'chao'), cx([-3 + b, -2.3, -0.5], [3 + b, 2.3, -0.06], 'mesa'), cx([-3 + b, -2.32, -0.42], [3 + b, -2.3, -0.32], 'faixa')], cilindros = [];
  for (const y of [-1.4, 0, 1.4]) cilindros.push(cil([3 + b, y - 0.1, -0.4], [5.2, y + 0.1, -0.2], 0.1, 0, 'pistao'), cil([-5.2, y - 0.1, -0.4], [-3 + b, y + 0.1, -0.2], 0.1, 0, 'pistao'));
  caixas.push(cx([5, -1.9, -0.9], [6, 1.9, 0.1], 'mesa'), cx([-6, -1.9, -0.9], [-5, 1.9, 0.1], 'mesa'));
  for (let a = 0; a < ANDARES; a++) {
    const z = a * PE, d0 = desloca(s, a), d1 = desloca(s, a + 1), giro = Math.atan2(d1 - d0, PE) * 180 / Math.PI, meio = (d0 + d1) / 2;
    const ergue = (x, y, larg, prof, m, extra) => caixas.push(cx([x + meio, y, z + 0.05], [x + larg + meio, y + prof, z + PE - 0.05], m, { rot: [0, giro, 0], ...extra }));
    caixas.push(cx([-LX / 2 - 0.08 + d1, -LY / 2 - 0.08, z + PE - 0.06], [LX / 2 + 0.08 + d1, LY / 2 + 0.08, z + PE], 'laje'));
    if (!a) caixas.push(cx([-LX / 2 - 0.08 + d0, -LY / 2 - 0.08, -0.06], [LX / 2 + 0.08 + d0, LY / 2 + 0.08, 0], 'laje'));
    let k = 0;
    for (let x = -LX / 2; x < LX / 2 - 0.02; x += 0.3) for (const y of [-LY / 2, LY / 2 - 0.05]) { ergue(x, y, 0.035, 0.05, 'aco'); }
    for (let y = -LY / 2; y < LY / 2; y += 0.3) for (const x of [-LX / 2, LX / 2 - 0.05]) ergue(x, y, 0.05, 0.035, 'aco');
    // fechamento parcial, diferente em cada andar
    for (let x = -LX / 2; x < LX / 2 - 0.1; x += 0.6) if (fecha[a][k++] > 0.42) ergue(x + 0.01, -LY / 2 - 0.02, 0.58, 0.02, a % 3 ? 'gesso' : 'placa', { uv: fecha[a][k] });
    for (let y = -LY / 2; y < LY / 2 - 0.1; y += 0.675) if (fecha[a][k++] > 0.36) ergue(LX / 2, y + 0.01, 0.02, 0.655, a % 3 ? 'gesso' : 'placa', { uv: fecha[a][k] });
  }
  return { texturas: texturas('osb'), materiais, caixas, cilindros, camera, luzes: [refletor([-13, -17, 20], [0, 0, 4], 4, 4, neutro(150)), refletor([18, -2, 12], [0, 0, 5], 4, 6, frio(16))], ceu: [[0.3, 0.31, 0.33], [0.42, 0.46, 0.53]], exposicao: 1.12, contraste: 1.06, teto: 8 };
};

const L = 62, G = 12;
await produzir({
  nome: '25-steel-frame-terremoto-teste-cfs10', dur, filme: { cena, amostras: 72, sub: 3 },
  html: `<i class="veu" style="top:0;height:1350px;right:auto;width:600px;background:linear-gradient(90deg,rgba(14,16,19,.78),transparent)"></i><i class="veu" style="top:0;height:480px;background:linear-gradient(180deg,rgba(20,23,28,.8),transparent)"></i><i class="veu" style="top:960px;height:390px;background:linear-gradient(180deg,transparent,rgba(14,16,19,.94) 42%)"></i>
${tituloVivo(['10 andares,', '18 terremotos'], 78, 118)}
<div class="abs q18">${Array.from({ length: N }, (_, i) => `<i class="${i > 14 ? 'max' : ''}"></i>`).join('')}</div>
<p class="txt" id="t1" style="top:${440 + 6 * (L + G) + 22}px;font-size:34px;line-height:1.3">três chegaram<br>ao nível máximo</p>
<p class="txt" id="fim" style="top:1078px;right:72px">O sistema estrutural manteve a integridade, segundo a coordenação do teste.</p><p class="txt fonte" style="top:1186px">UC San Diego, 2025. Balanço ampliado para se ver.</p>`,
  css: `.q18{left:72px;top:440px;width:${3 * L + 2 * G}px;display:grid;grid-template-columns:repeat(3,${L}px);gap:${G}px}.q18 i{display:block;width:${L}px;height:${L}px;border:6px solid #fff;opacity:.34}.fonte{font-size:34px;color:#c3c6ca}`,
  seek: `s=>{const T=${JSON.stringify(T.map(([a, d]) => [+a.toFixed(3), +d.toFixed(3)]))};todos('.q18 i').forEach((e,i)=>{const k=clamp((s-T[i][0])/.1);e.style.background=k>.5?'#fff':'transparent';e.style.opacity=.34+.66*k;if(i<15&&k>.5){e.style.background='rgba(255,255,255,.5)'}});ver('#t1',sai((s-T[15][0])/.4));ver('#fim',sai((s-${(PARA + 0.35).toFixed(2)})/.6),16)}`,
});
