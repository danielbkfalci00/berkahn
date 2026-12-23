// Ruído de passo. Post de 12/02/2027. Nunes, Zini e Pagnussat, Acústica e Vibrações n. 46, 2014: mesma laje maciça de 12 cm com o mesmo contrapiso, 78 dB com porcelanato e 60 dB com laminado sobre manta.
// Ideia: a máquina do ensaio. Cinco martelos de aço de 500 g caem de 4 cm, um depois do outro, primeiro no porcelanato e depois no laminado.
// A onda embaixo tem a altura da pressão sonora: 18 dB a menos são 1/8 da altura.
import { cil, cx, feita, misto, neutro, frio, produzir, refletor, sorteio, texturas, vai } from './acervo3d.mjs';
import { projetar } from './cena3d.mjs';
import { tituloVivo } from './video.mjs';

const W = 1080, H = 1350, DB = [78, 60], RAZAO = 10 ** ((DB[1] - DB[0]) / 20);
const CICLO = 1.0, MUDA = 3.1, LEVA = 1.0, dur = 8.4, MEIO = 2.62; // CICLO em segundos de tela (metade da velocidade real); centro de cada piso em x
const camera = { olho: [0, -17, 7.2], alvo: [0, 0, 0.35], abre: 44.6, desvio: [0, -0.015] };
const materiais = {
  fundo: { cor: [0.88, 0.87, 0.845], aspero: 0.9, reflexo: 0.02 }, concreto: { cor: [0.62, 0.61, 0.6], textura: 'concreto', escala: 3.2, aspero: 0.9, reflexo: 0.02, relevo: 1.2 }, contrapiso: { cor: [0.74, 0.72, 0.68], textura: 'concreto', escala: 1.1, aspero: 1, reflexo: 0 },
  porcelanato: { cor: [0.8, 0.79, 0.77], textura: 'marmore', escala: 4.4, aspero: 0.13, reflexo: 0.05, bisel: 0.012 }, manta: { cor: [0.05, 0.05, 0.055], aspero: 1, reflexo: 0 }, laminado: { cor: [0.92, 0.88, 0.84], textura: 'carvalho', escala: 4.6, aspero: 0.34, reflexo: 0.04, varia: 0.12, bisel: 0.008 },
  martelo: { tipo: 'metal', cor: [0.8, 0.79, 0.77], aspero: 0.2 }, corpo: { cor: [0.018, 0.018, 0.019], aspero: 0.36, reflexo: 0.05, bisel: 0.03 }, eixo: { tipo: 'metal', cor: [0.6, 0.6, 0.6], aspero: 0.3 }, pe: { cor: [0.03, 0.03, 0.03], aspero: 0.9 },
};
const concreto = await feita('concreto');
const bate = (s, k) => ((s / CICLO + k / 5) % 1 + 1) % 1; // fase do martelo k: sobe devagar, cai, descansa
const altura = p => (p < 0.06 ? 0 : p < 0.7 ? 0.4 * vai((p - 0.06) / 0.64) : p < 0.88 ? 0.4 * (1 - ((p - 0.7) / 0.18) ** 2) : 0);
const onde = s => misto(-MEIO, MEIO, vai((s - MUDA) / LEVA)), noAr = s => { const k = (s - MUDA) / LEVA; return k > 0 && k < 1 ? 0.55 * Math.sin(Math.PI * k) ** 0.8 : 0; };
const piso = (() => { const r = [cx([-400, -60, -8], [400, 700, -1.92], 'fundo'), cx([-5.24, -1.7, -1.9], [5.24, 1.7, -0.7], 'concreto'), cx([-5.24, -1.7, -0.7], [5.24, 1.7, -0.19], 'contrapiso')], u = sorteio(3);
  for (const x of [-5.24, -2.62]) r.push(cx([x, -1.7, -0.19], [x + 2.61, 1.7, 0], 'porcelanato', { uv: u() }));
  r.push(cx([0.012, -1.7, -0.19], [5.24, 1.7, -0.1], 'manta'));
  for (let y = -1.7, i = 0; y < 1.69; y += 0.68, i++) { let x = 0.012; for (const f of i % 2 ? [3.1, 5.24] : [1.7, 5.24]) { r.push(cx([x, y, -0.1], [f - 0.006, y + 0.674, 0], 'laminado', { uv: u() })); x = f; } }
  return r; })();
const cena = f => {
  const s = f / 30, x = onde(s), z = noAr(s), parado = z > 0, caixas = [...piso], cilindros = [];
  caixas.push(cx([x - 2.42, -0.42, 1.3 + z], [x + 2.42, 0.42, 1.95 + z], 'corpo'), cx([x - 2.5, -0.36, 0.1 + z], [x - 2.34, 0.36, 1.5 + z], 'corpo'), cx([x + 2.34, -0.36, 0.1 + z], [x + 2.5, 0.36, 1.5 + z], 'corpo'), cx([x - 2.3, -0.2, 0.92 + z], [x + 2.3, 0.2, 1.0 + z], 'corpo'));
  for (const [a, b] of [[-2.42, -0.28], [-2.42, 0.28], [2.42, -0.28], [2.42, 0.28]]) cilindros.push(cil([x + a - 0.09, b - 0.09, z], [x + a + 0.09, b + 0.09, 0.11 + z], 0.09, 2, 'pe'));
  cilindros.push(cil([x - 2.34, -0.045, 1.185 + z], [x + 2.34, 0.045, 1.275 + z], 0.045, 0, 'eixo'));
  for (let k = 0; k < 5; k++) { const h = parado ? 0.4 : altura(bate(s, k)), a = x + (k - 2) * 0.92; cilindros.push(cil([a - 0.15, -0.15, 0.002 + h + z], [a + 0.15, 0.15, 0.9 + h + z], 0.15, 2, 'martelo'), cil([a - 0.05, -0.05, 0.9 + h + z], [a + 0.05, 0.05, 1.32 + h + z], 0.05, 2, 'eixo')); }
  return { texturas: { ...texturas('marmore', 'carvalho'), concreto }, materiais, caixas, cilindros, camera, luzes: [refletor([-9, -8, 13], [0, 0, 0], 4.6, 3.6, neutro(58)), refletor([12, -3, 9], [0, 0, 0], 3, 4, frio(9))], ceu: [[0.72, 0.71, 0.69], [0.82, 0.83, 0.85]], exposicao: 1.22, contraste: 1.05, teto: 8 };
};

// onda: um pulso por batida, com a pressão relativa de cada piso
const px = (x, z) => projetar(camera, [x, -1.7, z], W, H), Y = px(0, -1.3)[1], ALTO = (px(0, -1.9)[1] - px(0, -0.7)[1]) / 2 - 7, XA = px(-5.24, -1.3)[0] + 26, XB = px(5.24, -1.3)[0] - 26;
await produzir({
  nome: '20-acustica-entrepiso-steel-frame', w: W, h: H, dur, claro: true, filme: { cena, amostras: 72, sub: 2 },
  html: `${tituloVivo(['O mesmo passo', 'em dois pisos'], 78, 112)}<p class="txt" style="top:330px">Ruído de impacto na mesma laje de concreto</p>
<svg class="abs" width="${W}" height="${H}"><path id="onda" fill="#fff"/></svg>
<div class="abs col" id="c1" style="left:72px"><p class="db" data-t>${DB[0]} dB</p><p class="nome" data-t>com porcelanato</p></div><div class="abs col" id="c2" style="left:558px"><p class="db" data-t>${DB[1]} dB</p><p class="nome" data-t>com laminado sobre manta</p></div>
<p class="txt fonte" style="top:1184px">Ensaio de campo, Acústica e Vibrações, 2014</p>`,
  css: `.fonte{font-size:34px;color:#5f5d57}.col{top:996px}.db{font-size:112px;font-weight:300;letter-spacing:-.06em;line-height:1;white-space:nowrap}.nome{font-size:36px;font-weight:500;letter-spacing:-.025em;margin-top:12px;white-space:nowrap}`,
  seek: `s=>{const M=${MUDA},L=${LEVA},D=${dur},C=${CICLO},Y=${Y.toFixed(1)},A=${ALTO.toFixed(1)},XA=${XA.toFixed(1)},XB=${XB.toFixed(1)},R=${RAZAO.toFixed(5)};
    // envoltória da onda: batidas a cada C/5, com queda rápida e grão fixo
    const nivel=t=>{if(t<0)return 0;const p=((t/C*5+.6)%1+1)%1;return Math.exp(-p*2)*(.82+.18*Math.sin(t*61))};
    let d='';const barra=6,passo=11.7,meio=540;for(let x=XA;x<=XB-barra;x+=passo){const esq=x<meio-9,fim=${dur - 0.7},t=esq?(x-XA)/(meio-XA)*M:M+L+(x-meio)/(XB-meio)*(fim-M-L);if(t>s)break;if(!esq&&x<meio+9)continue;const g=(.55+.45*Math.abs(Math.sin(x*1.7)))*nivel(t),h=Math.max(3,A*(esq?1:R)*g);d+='M'+x.toFixed(1)+' '+(Y-h).toFixed(1)+'h'+barra+'v'+(2*h).toFixed(1)+'h-'+barra+'Z'}
    um('#onda').setAttribute('d',d);ver('#c1',sai((s-.3)/.6),18);ver('#c2',sai((s-M-L)/.6),18)}`,
});
