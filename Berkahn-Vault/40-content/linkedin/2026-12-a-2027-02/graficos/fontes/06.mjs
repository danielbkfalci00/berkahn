// Construir em 2027 vale a pena? Post de 30/12/2026. Conferir o INCC-M na véspera e trocar INCC e a fonte.
// Ideia: a trena mede a espera. Cada mês puxa mais um trecho de fita e a conta sobe junto. Embaixo, a planta da casa que ainda não começou.
import { cil, clamp, cx, desenhada, feita, marcaSvg, neutro, produzir, refletor, vai } from './acervo3d.mjs';
import { tituloVivo } from './video.mjs';

const OBRA = 1500, INCC = 6.77, ANO = OBRA * INCC / 100; // R$ mil
const MESES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
const mil = v => (Math.floor(v * 10) / 10).toFixed(1).replace('.', ',');
const PUXA = 4.6, MES = 0.225, INICIO = 0.2, BOCA = -1.05, X = 1.02, LARG = 0.4; // unidade: 10 cm

const letra = 'font-family="Manrope, Montserrat, Arial" font-weight="800"';
const fita = await desenhada(MESES.map((n, i) => { const x = (i % 4) * 256, y = Math.floor(i / 4) * 256; // 16 células, uma por mês
  return `<g transform="translate(${x} ${y})"><rect width="256" height="256" fill="#f0b90b"/><rect y="0" width="256" height="9" fill="#16130c"/>${[0.25, 0.5, 0.75].map(k => `<rect y="${256 * k - 3}" width="${k === 0.5 ? 58 : 34}" height="7" fill="#16130c"/><rect x="${256 - (k === 0.5 ? 58 : 34)}" y="${256 * k - 3}" width="${k === 0.5 ? 58 : 34}" height="7" fill="#16130c"/>`).join('')}
<text x="128" y="166" text-anchor="middle" ${letra} font-size="104" textLength="${n.length * 41}" lengthAdjust="spacingAndGlyphs" fill="#16130c">${n}</text></g>`; }).join('') + '<rect y="768" width="256" height="256" fill="#f0b90b"/>');
const rotulo = await desenhada(`<rect width="1024" height="1024" fill="#0c0c0d"/>${marcaSvg(132, 430, 760, '#f4f2ec')}`);

// planta da casa, desenhada em unidades da mesa
const parede = '#cfcbc0', traco = '#d7d3c9';
const planta = await desenhada(`<rect width="1024" height="1024" fill="#f1efe9"/><g transform="scale(${1024 / 5.2} ${1024 / 6.4}) translate(2.6 3.2) scale(1 -1)" fill="none" stroke="${traco}" stroke-width=".011">
<g stroke="${parede}" stroke-width=".055"><path d="M-1.62 -1.5H1.5V1.55H-1.62ZM-1.62 .35H-.7M-.35 .35H.55M.9 .35H1.5M.1 .35V1.55M.55 -1.5V-.55M.55 -.2V.35M-.62 -1.5V-1.02M-.62 -.68V.35"/></g>
<path d="M-.7 .35A.35 .35 0 0 0 -.35 .7V.35M.55 .35A.35 .35 0 0 1 .9 .7V.35M.55 -.55A.35 .35 0 0 1 .9 -.2H.55M-.62 -1.02A.34 .34 0 0 1 -.28 -.68H-.62"/>
<path d="M-1.45 1.72H1.5M-1.62 1.66V1.78M.1 1.66V1.78M1.5 1.66V1.78M-1.8 -1.5V1.55M-1.86 -1.5H-1.74M-1.86 .35H-1.74M-1.86 1.55H-1.74M1.7 -1.5V1.55M1.64 -1.5H1.76M1.64 .35H1.76M1.64 1.55H1.76"/>
${Array.from({ length: 9 }, (_, i) => `<path d="M${-1.5 + i * 0.1} -1.38V-.86"/>`).join('')}<path d="M-1.5 -1.12H-.7M-.75 -1.17L-.68 -1.12L-.75 -1.07"/>
<rect x="-1.4" y=".75" width=".62" height=".6"/><rect x=".35" y=".85" width=".7" height=".55"/><rect x="1.1" y="-1.35" width=".3" height=".62"/><circle cx=".98" cy="-1.18" r=".07"/><rect x="-.4" y="-.6" width=".62" height=".34"/>
<path d="M-1.62 -.55V-.05M1.5 .7V1.25M-.9 1.55H-.3M.4 1.55H1.05M-.2 -1.5H.3" stroke="#f1efe9" stroke-width=".034"/><path d="M-2.4 -1.95H2.3M-2.4 2.5H2.3M-2.4 -1.95V2.5M2.3 -1.95V2.5"/></g>`, 2048);

const materiais = {
  papel: { textura: 'planta', aspero: 0.9, reflexo: 0.02 }, fita: { textura: 'fita', aspero: 0.32, reflexo: 0.05 }, corpo: { cor: [0.016, 0.016, 0.017], aspero: 0.42, reflexo: 0.045, bisel: 0.05 }, aba: { cor: [0.62, 0.44, 0.03], aspero: 0.4, bisel: 0.03 },
  rotulo: { textura: 'rotulo', aspero: 0.4, reflexo: 0.04 }, aco: { cor: [0.8, 0.82, 0.84], textura: 'metal', escala: 1.2, aspero: 0.24, reflexo: 0.3, bisel: 0.012 }, borracha: { cor: [0.03, 0.03, 0.031], aspero: 0.85, bisel: 0.03 },
};
const camera = { olho: [0, -2.2, 10], alvo: [0, 0, 0], abre: 24.8, lente: 0.03 };
const metal = await feita('metal', () => desenhada(`<rect width="1024" height="1024" fill="#c9ccce"/>${Array.from({ length: 420 }, (_, i) => `<rect y="${(i * 2.44).toFixed(1)}" width="1024" height="1.6" fill="${i % 3 ? '#d7dadb' : '#b4b8bb'}" opacity="${((i * 37) % 10) / 12}"/>`).join('')}`));

const meses = s => 12 * vai(s / PUXA) + (s > PUXA ? 0.16 * Math.exp(-7 * (s - PUXA)) * Math.sin(26 * (s - PUXA)) : 0);
const cena = i => {
  const ponta = BOCA + 0.03 + (INICIO + 12 * MES) * clamp(meses(i / 30), 0, 12.3) / 12, z = 0.1, x0 = X - LARG / 2, x1 = X + LARG / 2, h = 0.7;
  const caixas = [cx([-2.6, -3.2, -0.1], [2.6, 3.2, 0], 'papel', { gira: 3 }),
    cx([X - 0.31, BOCA - 0.76, 0.02], [X + 0.31, BOCA, h], 'corpo'), cx([X - 0.335, BOCA - 0.62, 0.1], [X + 0.335, BOCA - 0.2, h - 0.12], 'borracha'), cx([X - 0.25, BOCA - 0.5, h - 0.002], [X + 0.25, BOCA - 0.2, h + 0.006], 'rotulo', { gira: 3 }),
    cx([X - 0.13, BOCA - 0.16, h - 0.02], [X + 0.13, BOCA - 0.05, h + 0.055], 'aba'), cx([X - 0.24, BOCA - 0.05, 0.05], [X + 0.24, BOCA + 0.02, 0.085], 'corpo'),
    ...[-0.62, -0.68].map(y => cx([X - 0.2, BOCA + y, h - 0.01], [X + 0.2, BOCA + y + 0.03, h + 0.012], 'borracha')),
    // gancho da ponta
    cx([X - 0.2, ponta, z - 0.09], [X + 0.2, ponta + 0.022, z + 0.05], 'aco'), cx([X - 0.13, ponta - 0.17, z + 0.012], [X + 0.13, ponta + 0.02, z + 0.026], 'aco')];
  caixas.push(cx([x0, ponta - INICIO, z], [x1, ponta, z + 0.012], 'fita', { gira: 4, uv: 12 }));
  for (let m = 0; m < 12; m++) { const y1 = ponta - INICIO - m * MES, y0 = y1 - MES; if (y1 > BOCA - 0.3) caixas.push(cx([x0, y0, z], [x1, y1, z + 0.012], 'fita', { gira: 4, uv: m })); }
  return { texturas: { planta, fita, rotulo, metal }, materiais, caixas, cilindros: [...[[-0.07, -0.05], [0.07, -0.05], [0, -0.12]].map(([a, b]) => cil([X + a - 0.022, ponta + b - 0.022, z + 0.02], [X + a + 0.022, ponta + b + 0.022, z + 0.036], 0.022, 2, 'aco')),
      ...[[-0.25, -0.09], [0.25, -0.09], [-0.25, -0.69], [0.25, -0.69]].map(([a, b]) => cil([X + a - 0.026, BOCA + b - 0.026, h - 0.01], [X + a + 0.026, BOCA + b + 0.026, h + 0.012], 0.026, 2, 'aco'))],
    luzes: [refletor([-4.6, 4.2, 7.2], [0.6, 0, 0], 1.5, 1.5, neutro(205))], ceu: [[0.3, 0.3, 0.3], [0.34, 0.37, 0.42]], camera, exposicao: 1.12, contraste: 1.05, teto: 8 };
};

await produzir({
  nome: '06-construir-em-2027-vale-a-pena', dur: 8.4, claro: true, filme: { cena, amostras: 75, sub: 5, lado: 2048 },
  html: `${tituloVivo(['Quanto custa', 'esperar para', 'construir'], 78, 104)}
<p class="abs conta" data-t><small>R$</small><span id="v">${mil(ANO)}</span> mil</p><p class="abs prazo" data-t>a mais em <span id="m">12 meses</span></p>
<p class="txt" style="top:850px;width:640px">Casa orçada em R$ 1,5 milhão, no ritmo do INCC-M dos últimos 12 meses, de ${String(INCC).replace('.', ',')}%.</p>
<p class="txt" id="mes" style="top:1066px;font-weight:700">São R$ ${(ANO / 12).toFixed(1).replace('.', ',')} mil por mês.</p><p class="txt fonte" style="top:1130px">FGV, novembro de 2026</p>`,
  css: `.conta{left:66px;top:520px;font-size:136px;font-weight:300;letter-spacing:-.06em;line-height:1;white-space:nowrap}.conta small{font-size:54px;letter-spacing:-.03em;margin-right:14px}
.prazo{left:72px;top:680px;font-size:46px;font-weight:500;letter-spacing:-.03em}.fonte{font-size:34px;color:#5f5d57}`,
  seek: `s=>{const m=12*vai(s/${PUXA}),n=Math.max(1,Math.round(m));um('#v').textContent=m<.1?'0':num(Math.floor(${ANO / 12}*m*10+.001)/10,1);um('#m').textContent=n+(n===1?' mês':' meses');ver('#mes',sai((s-${PUXA + 0.2})/.6),18)}`,
});
