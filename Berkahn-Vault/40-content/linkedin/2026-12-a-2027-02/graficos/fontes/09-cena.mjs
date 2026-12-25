// Fotos em close do contrato, para o carrossel 09. A página é desenhada em HTML, vira textura e é fotografada na cena:
// papel sobre mesa preta, luz de janela com persiana, foco na lacuna e caneta azul. Cada cláusula tem ângulo e luz próprios.
// node .../09-cena.mjs [teste] [nomes...]
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { CHROME, fonte } from './base.mjs';
import { projetar, renderizar } from './cena3d.mjs';

const SAIDA = 'Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos/fontes/maquetes';
const LADO = 2400, AZUL = '#1b3da8'; // folha de 1200 x 1200 unidades, com 1 unidade = 1 mm na cena

// ---- a página do contrato ------------------------------------------------------------------------
const lac = (larg, circula = false, dentro = '') => `<i class="lac" ${circula ? 'data-circulo' : ''} style="width:${larg}px">${dentro}</i>`;
const css = `@font-face{font-family:Manrope;src:url(data:font/woff2;base64,${fonte});font-weight:200 800}
*{margin:0;padding:0;box-sizing:border-box}body{width:1200px;height:1200px;background:#fff;font-family:Manrope;color:#0b0b0c;position:relative;overflow:hidden}
.a{position:absolute;left:96px;white-space:nowrap;letter-spacing:-.03em;font-weight:400;line-height:1.62;font-size:66px}
.fraco{color:#77777a;font-size:44px;line-height:1.6}.tt{font-size:52px;font-weight:700;letter-spacing:-.02em}
.lac{display:inline-block;height:.9em;vertical-align:-.16em;border-bottom:5px solid #0b0b0c;text-align:center;font-style:normal;line-height:.9em}

.itens p{display:flex;align-items:center;gap:34px;font-size:60px;line-height:1.72}.itens b{width:50px;height:50px;border:6px solid #0b0b0c;display:block}
svg{position:absolute;left:0;top:0;width:1200px;height:1200px;mix-blend-mode:multiply}`;
const caneta = `let s=SEMENTE;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
function traco(pts,larg,fase){const E=[],D=[],n=pts.length;pts.forEach((q,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,t=i/(n-1);
  const w=larg/2*(.7+.3*Math.sin(i*.09+fase)+.12*Math.sin(i*.37))*Math.min(1,.35+t*9)*Math.min(1,.3+(1-t)*7);E.push([q[0]-dy/m*w,q[1]+dx/m*w]);D.unshift([q[0]+dy/m*w,q[1]-dx/m*w])});
  return 'M'+E.concat(D).map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z'}
function circulo(cx,cy,rx,ry){const p=[],ini=-2.5-rnd()*.5,voltas=1.09+rnd()*.05,f=rnd()*6;for(let i=0;i<=170;i++){const t=i/170,a=ini+t*voltas*Math.PI*2,k=.965+t*.085+.018*Math.sin(a*2+f);p.push([cx+Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k+t*4])}return p}
const curva=(P,n=16)=>{const o=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,a=t*t,b=a*t;o.push([0,1].map(j=>.5*(2*p1[j]+(p2[j]-p0[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*a+(3*p1[j]-p0[j]-3*p2[j]+p3[j])*b)))}}o.push(P.at(-1));return o};
let d='';document.querySelectorAll('[data-circulo]').forEach((e,n)=>{const r=e.getBoundingClientRect();d+=traco(circulo(r.left+r.width/2,r.top+r.height/2+2,r.width/2+40,r.height/2+27),7,n+SEMENTE)});
document.querySelectorAll('[data-visto]').forEach((e,n)=>{const r=e.getBoundingClientRect(),x=r.left,y=r.top,j=()=>rnd()*7-3;d+=traco(curva([[x+2+j(),y+22+j()],[x+14+j(),y+36+j()],[x+22,y+46+j()],[x+42+j(),y+12+j()],[x+78+j(),y-26+j()]],12),9,n)});
document.querySelectorAll('[data-assina]').forEach(()=>{const A=[[190,812],[214,700],[262,592],[300,560],[306,640],[276,760],[262,836],[300,742],[360,688],[392,716],[378,790],[404,804],[446,730],[470,712],[474,790],[506,800],[546,724],[566,716],[566,792],[604,798],[660,700],[700,610],[712,590],[694,690],[684,800],[724,752],[768,722],[782,770],[806,796],[866,760],[930,742],[1000,770]].map(([x,y])=>[x*.92+40,y*.92-250]);
  d+=traco(curva(A,14),8,3)+traco(curva([[330,880],[480,842],[640,850],[900,812]].map(([x,y])=>[x*.92+40,y*.92-250]),20),6,5)});
document.body.insertAdjacentHTML('beforeend','<svg viewBox="0 0 1200 1200"><path fill="${AZUL}" d="'+d+'"/></svg>');`;

const linhas = (topo, l, classe = '') => `<p class="a ${classe}" style="top:${topo}px">${l.join('<br>')}</p>`;
// Páginas de baixo: a cláusula começa no topo da folha, porque em cima dela aparece a mesa.
const paginas = {
  capa: linhas(66, ['CONTRATO DE EMPREITADA'], 'tt') + linhas(182, ['Cláusula 1ª. A CONTRATADA executa', `a obra sob a ART nº ${lac(380, true)},`, `em nome de ${lac(420)}.`, `Cláusula 2ª. O preço é de R$ ${lac(270)},`, `e cada parcela é devida quando`]),
  art: linhas(40, ['de cada projeto e da execução da obra.'], 'fraco') + linhas(150, ['Cláusula 1ª.', 'A obra é executada', `sob a ART nº ${lac(370, true)}`, `em nome de ${lac(430)}`]),
  etapa: linhas(84, ['Cláusula 2ª.', `A parcela de R$ ${lac(250)}`, `é paga com ${lac(410, true)}`, 'pronta e medida']),
  indice: linhas(40, ['a cada período, sobre o saldo do contrato.'], 'fraco') + linhas(150, ['Cláusula 3ª.', 'O saldo é corrigido', `pelo ${lac(330, true)} a partir`, `de ${lac(110)} / ${lac(110)} / ${lac(170)}`]),
  aditivo: linhas(84, ['Cláusula 4ª.', 'Mudança de projeto só é', 'cobrada com pedido escrito', `de ${lac(560, true)}`]),
  garantia: linhas(40, ['contados da entrega da obra.'], 'fraco') + linhas(150, ['Cláusula 5ª.', 'A construtora responde', 'pela solidez e segurança', `da obra por ${lac(150, true, '5')} anos`]),
  rescisao: linhas(84, ['Cláusula 6ª.', 'Suspensa a obra, o que', 'já foi executado é pago', `por ${lac(590, true)}`]),
  lsf: linhas(40, ['Anexo. Responsáveis técnicos'], 'fraco') + linhas(150, [`ART do cálculo ${lac(390, true)}`, `ART da montagem ${lac(330, true)}`, `Fornecedor dos perfis ${lac(270)}`]),
  lista: `<div class="a itens" style="top:84px">${['ART ou RRT com número e nome', 'Parcela presa a etapa medida', 'Índice e data-base do reajuste', 'Aditivo só com pedido escrito', 'Cinco anos pela solidez da obra', 'Pagamento se a obra parar'].map(t => `<p><b data-visto></b>${t}</p>`).join('')}</div>`,
  assina: linhas(40, ['São Paulo, ____ de ______________ de 2027'], 'fraco') + `<p class="a" style="top:420px"><i class="lac" style="width:980px"></i></p>` + linhas(540, ['Dono da obra'], 'fraco') + '<i data-assina></i>',
};

// ---- a foto ---------------------------------------------------------------------------------------
/** Caneta feita de esferas encadeadas: corpo preto, anel e ponta de metal. de e para em mm sobre a folha. */
function canetaPreta([x0, y0], [x1, y1], z = 9) {
  const es = [], L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, em = (t, sobe = 0) => [x0 + ux * t, y0 + uy * t, z + sobe];
  for (let t = 0; t < 26; t += 0.7) es.push({ c: em(t, -8 + t * 0.3), r: 1.1 + t * 0.2, m: 'metal' });
  for (let t = 26; t < L; t += 1.4) es.push({ c: em(t, Math.min(3, (t - 26) * 0.05)), r: 9.4 + Math.min(4.6, (t - 26) * 0.06), m: t > 232 && t < 246 ? 'metal' : 'laca' });
  return es;
}

/**
 * Vista: giro e inclinação da câmera, luz e onde o texto do papel cai no slide (esquerda, topo e largura, em pixels de 1080 x 1350).
 * A distância e o deslocamento saem da conta, para nenhuma palavra ficar cortada. fim: onde a folha termina, para a mesa aparecer embaixo.
 */
const vistas = {
  capa: { incl: 50, giro: -9, luz: 1, x: 66, y: 96, larg: 1080, lente: 62, fim: 790, esferas: () => canetaPreta([930, 868], [1240, 1175]) },
  art: { incl: 60, giro: -6, luz: 2, x: 78, y: 150, larg: 900 },
  etapa: { incl: 58, giro: 6, luz: 3, x: 78, y: 690, larg: 900 },
  indice: { incl: 54, giro: 7, luz: 4, x: 78, y: 150, larg: 900 },
  aditivo: { incl: 62, giro: -5, luz: 5, x: 78, y: 690, larg: 930 },
  garantia: { incl: 56, giro: -8, luz: 6, x: 78, y: 150, larg: 900 },
  rescisao: { incl: 60, giro: 5, luz: 7, x: 78, y: 690, larg: 920 },
  lsf: { incl: 56, giro: 7, luz: 8, x: 78, y: 170, larg: 930 },
  lista: { incl: 62, giro: -5, luz: 9, x: 78, y: 560, larg: 900 },
  assina: { incl: 50, giro: -7, luz: 10, x: 64, y: 330, larg: 960, lente: 52, esferas: () => canetaPreta([1010, 742], [1300, 1075]) },
};

/** Acha a câmera que faz a caixa do texto cair no lugar pedido. */
function enquadrar(v, [x0, y0, x1, y1]) {
  const W = 1080, H = 1350, g = v.giro * Math.PI / 180, inc = v.incl * Math.PI / 180, alvo = [(x0 + x1) / 2, 1200 - (y0 + y1) / 2, 0];
  const cantos = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => [x, 1200 - y, 0]);
  let dist = 2600, cam;
  for (let i = 0; i < 12; i++) {
    cam = { olho: [alvo[0] + Math.sin(g) * Math.cos(inc) * dist, alvo[1] - Math.cos(g) * Math.cos(inc) * dist, Math.sin(inc) * dist], alvo, abre: 24, desvio: [0, 0] };
    const q = cantos.map(c => projetar(cam, c, W, H)), larg = Math.max(...q.map(p => p[0])) - Math.min(...q.map(p => p[0]));
    dist *= larg / v.larg;
  }
  const q = cantos.map(c => projetar(cam, c, W, H)), esq = Math.min(...q.map(p => p[0])), topo = Math.min(...q.map(p => p[1]));
  cam.desvio = [(esq - v.x) * 2 / W * (W / H), (v.y - topo) * 2 / H];
  return cam;
}

const teste = process.argv.includes('teste'), so = process.argv.slice(2).filter(a => a !== 'teste');
mkdirSync(SAIDA, { recursive: true });
const alvo = Object.entries(vistas).map(([nome, v]) => ({ nome, ...v })).filter(v => !so.length || so.includes(v.nome)), folhas = {}, caixasT = {};
const nav = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 300000 });
const p = await nav.newPage();
await p.setViewport({ width: 1200, height: 1200, deviceScaleFactor: LADO / 1200 });
for (const [i, v] of alvo.entries()) {
  await p.setContent(`<!doctype html><meta charset="utf-8"><style>${css}</style>${paginas[v.nome]}`);
  await p.evaluate(() => Promise.all(['400 60px Manrope', '700 60px Manrope'].map(f => document.fonts.load(f))).then(() => document.fonts.ready));
  await p.evaluate(`(()=>{${caneta.replaceAll('SEMENTE', String(7 + i * 13))}})()`);
  caixasT[v.nome] = await p.evaluate(() => { const r = [...document.querySelectorAll('.a:not(.fraco):not(.tt)')].map(e => e.getBoundingClientRect()); return [Math.min(...r.map(q => q.left)), Math.min(...r.map(q => q.top)), Math.max(...r.map(q => q.right)), Math.max(...r.map(q => q.bottom))]; });
  folhas[v.nome] = await sharp(await p.screenshot()).flip().png().toBuffer(); // na cena, y cresce para o alto da página
}
await nav.close();

const materiais = {
  papel: { cor: [0.9, 0.895, 0.875], textura: 'folha', escala: 1200, aspero: 0.85, reflexo: 0.025 }, verso: { cor: [0.88, 0.875, 0.855], aspero: 0.9 },
  mesa: { cor: [0.014, 0.013, 0.012], aspero: 0.3, reflexo: 0.045 }, laca: { cor: [0.01, 0.01, 0.012], aspero: 0.12, reflexo: 0.06 }, metal: { tipo: 'metal', cor: [0.86, 0.84, 0.8], aspero: 0.14 }, tapa: { cor: [0.02, 0.02, 0.02], aspero: 1 },
};
await renderizar(alvo.map(v => {
  const cam = enquadrar(v, caixasT[v.nome]);
  // persiana entre a janela e a folha: lâminas que riscam a luz
  const caixas = [{ a: [0, v.fim ? 1200 - v.fim : 0, -1.2], b: [1200, 1200, 0], m: 'papel', uv: 0 }, ...(v.fim ? [] : [{ a: [0, -900, -1.2], b: [1200, 0, 0], m: 'verso' }]), { a: [-9000, -9000, -400], b: [9000, 9000, -3], m: 'mesa' }];
  const lado = v.luz % 2 ? -1 : 1, base = 260 + (v.luz * 97) % 180;
  for (let i = -6; i < 15; i++) { const y = -900 + i * 210 + base; caixas.push({ a: [lado > 0 ? 2300 : -1300, y, 900], b: [lado > 0 ? 2320 : -1280, y + 74, 3400], m: 'tapa' }); }
  const jx = lado > 0 ? 5200 : -4000;
  return {
    arquivo: `${SAIDA}/09-${v.nome}${teste ? '-teste' : ''}.jpg`, w: teste ? 540 : 1350, h: teste ? 675 : 1688, amostras: teste ? 100 : 900, exposicao: 1.32, contraste: 1.06, teto: 5, lado: LADO,
    texturas: { folha: folhas[v.nome] }, materiais, caixas, esferas: v.esferas?.() ?? [], ceu: [[0.3, 0.3, 0.3], [0.5, 0.52, 0.56]], fundo: [0.01, 0.01, 0.01],
    luzes: [{ p: [jx, 700, 2700], u: lado > 0 ? [0, 0, 240] : [0, 240, 0], v: lado > 0 ? [0, 240, 0] : [0, 0, 240], e: [2600, 2230, 1720] }],
    camera: { ...cam, lente: v.lente ?? 42 },
  };
}));
