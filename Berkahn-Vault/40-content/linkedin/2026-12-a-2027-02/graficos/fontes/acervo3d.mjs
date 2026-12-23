// Peças, texturas e materiais que os vídeos usam nas cenas 3D, e o comando que testa ou produz um vídeo inteiro.
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { filmar, misturar, QUADROS } from './cena3d.mjs';
import { exportarFilme, FPS } from './video.mjs';
import { CHROME, fonte } from './base.mjs';
import { WORDMARK } from './marca.mjs';

const MAQ = 'Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos/fontes/maquetes', V10 = 'Docs/banco-imagens/video-10-laje-seca/';

// ---- peças ----------------------------------------------------------------------------------------
export const cx = (a, b, m, extra = {}) => ({ a, b, m, ...extra });
export const cil = (a, b, r, eixo, m, extra = {}) => ({ a, b, r, eixo, m, ...extra });
export const sorteio = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const misto = (a, b, k) => a + (b - a) * k;
export const sai = t => 1 - (1 - clamp(t)) ** 4;
export const vai = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; };

/** Perfil U enrijecido: alma, duas mesas e dois enrijecedores. u e v são os eixos da seção, w o do comprimento (0 x, 1 y, 2 z). */
export function perfil({ em, comp, w = 1, u = 0, v = 2, alma = 0.09, mesa = 0.04, enr = 0.014, e = 0.0025, vira = 1, m = 'aco', extra = {} }) {
  const peca = (u0, u1, v0, v1) => { const a = [...em], b = [...em]; a[u] += u0; b[u] += u1; a[v] += vira > 0 ? v0 : mesa - v1; b[v] += vira > 0 ? v1 : mesa - v0; b[w] += comp; return cx(a, b, m, extra); };
  return [peca(0, alma, 0, e), peca(0, e, 0, mesa), peca(alma - e, alma, 0, mesa), peca(0, enr, mesa - e, mesa), peca(alma - enr, alma, mesa - e, mesa)];
}

// ---- texturas feitas em código --------------------------------------------------------------------
export const ruido = semente => {
  const r = sorteio(semente), G = 256, v = Float32Array.from({ length: G * G }, r), s = t => t * t * (3 - 2 * t);
  const n = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = s(x - xi), fy = s(y - yi), at = (a, b) => v[((b % G + G) % G) * G + ((a % G + G) % G)]; return (at(xi, yi) * (1 - fx) + at(xi + 1, yi) * fx) * (1 - fy) + (at(xi, yi + 1) * (1 - fx) + at(xi + 1, yi + 1) * fx) * fy; };
  return (x, y, o = 5) => { let a = 0, p = 0.5, f = 1; for (let i = 0; i < o; i++) { a += p * n(x * f, y * f); p *= 0.5; f *= 2.03; } return a; };
};
const pintar = (L, cor) => { const px = Buffer.alloc(L * L * 3); for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) cor(x / L, y / L, x, y).forEach((c, k) => { px[(y * L + x) * 3 + k] = Math.max(0, Math.min(255, c)); }); return sharp(px, { raw: { width: L, height: L, channels: 3 } }).png().toBuffer(); };

const FEITAS = {
  concreto: () => { const f = ruido(11), g = ruido(29), r = sorteio(3), bolha = Array.from({ length: 260 }, () => [r(), r(), 0.0008 + r() ** 3 * 0.004]); const poro = new Uint8Array(1024 * 1024);
    for (const [bx, by, br] of bolha) for (let y = Math.floor((by - br) * 1024); y < (by + br) * 1024; y++) for (let x = Math.floor((bx - br) * 1024); x < (bx + br) * 1024; x++) if (x >= 0 && y >= 0 && x < 1024 && y < 1024 && Math.hypot(x / 1024 - bx, y / 1024 - by) < br) poro[y * 1024 + x] = 1;
    return pintar(1024, (u, v, x, y) => { const n = (f(u * 5, v * 5) - 0.5) * 46 + (g(u * 60, v * 60, 3) - 0.45) * 34, p = poro[y * 1024 + x] ? 58 : 0; return [186, 183, 177].map(c => c + n - p); }); },
  terra: () => { const f = ruido(41), g = ruido(77); return pintar(1024, (u, v) => { const n = (f(u * 9, v * 9) - 0.5) * 70, m = (g(u * 70, v * 70, 4) - 0.47) * 95, k = Math.max(0, g(u * 34 + 9, v * 34, 2) - 0.62) * 130; return [138 + n + m + k, 78 + n * 0.62 + m * 0.66 + k * 0.8, 50 + n * 0.42 + m * 0.5 + k * 0.66]; }); },
  grama: () => { const f = ruido(5), g = ruido(13); return pintar(1024, (u, v) => { const n = (f(u * 7, v * 7) - 0.5) * 36, m = (g(u * 150, v * 46, 3) - 0.45) * 95; return [98 + n + m * 0.8, 112 + n + m, 62 + n * 0.6 + m * 0.5]; }); },
  reboco: () => { const f = ruido(19); return pintar(1024, (u, v, x, y) => { const n = (f(x / 200, y / 200) - 0.5) * 34 + (f(x / 14 + 50, y / 14, 3) - 0.45) * 44; return [203 + n, 197 + n, 187 + n]; }); },
  'barro-claro': () => { const f = ruido(83); return pintar(1024, (u, v, x, y) => { const n = (f(x / 160, y / 160) - 0.5) * 52 + (f(x / 9 + 50, y / 30, 3) - 0.45) * 40; return [205 + n, 132 + n * 0.72, 98 + n * 0.58]; }); },
};
/** Textura gravada em maquetes/textura-<nome>.png na primeira vez. */
export async function feita(nome, faz = FEITAS[nome]) {
  const arq = `${MAQ}/textura-${nome}.png`;
  if (!existsSync(arq)) { mkdirSync(MAQ, { recursive: true }); writeFileSync(arq, await faz()); }
  return arq;
}
/** Textura desenhada em SVG. O texto sai na fonte do sistema; para sair em Manrope, usar impressas. */
export const desenhada = async (svg, L = 1024) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${L}" viewBox="0 0 1024 1024">${svg}</svg>`)).png().toBuffer();
/** Como desenhada, mas pelo Chrome, para o texto sair em Manrope. svgs: lista de desenhos em 1024 x 1024. */
export async function impressas(svgs, L = 1024) {
  const nav = await puppeteer.launch({ executablePath: CHROME, headless: true });
  try {
    const p = await nav.newPage(), r = [];
    await p.setViewport({ width: 1024, height: 1024, deviceScaleFactor: L / 1024 });
    for (const svg of svgs) {
      await p.setContent(`<!doctype html><style>@font-face{font-family:Manrope;src:url(data:font/woff2;base64,${fonte});font-weight:200 800}*{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024" font-family="Manrope">${svg}</svg>`);
      await p.evaluate(() => Promise.all(['300 90px Manrope', '500 90px Manrope', '700 90px Manrope'].map(f => document.fonts.load(f))).then(() => document.fonts.ready));
      r.push(Buffer.from(await p.screenshot({ type: 'png' })));
    }
    return r;
  } finally {
    await nav.close();
  }
}
export const marcaSvg = (x, y, larg, cor) => `<g transform="translate(${x} ${y}) scale(${larg / WORDMARK.w})"><path fill="${cor}" fill-rule="evenodd" d="${WORDMARK.d}"/></g>`;

export const TEXTURAS = { aco: V10 + 't-aco-galvanizado.png', la: V10 + 't-la-mineral.png', gesso: V10 + 't-gesso.png', cimenticia: V10 + 't-placa-cimenticia.png', carvalho: V10 + 't-carvalho.png', manta: V10 + 't-manta-grafite.png', osb: `${MAQ}/textura-osb.png`, marmore: `${MAQ}/textura-marmore.png` };
/** Só as texturas pedidas, para não encher a placa de vídeo. */
export const texturas = (...nomes) => Object.fromEntries(nomes.map(n => [n, TEXTURAS[n]]));
export const quente = k => [1, 0.8, 0.58].map(v => v * k), frio = k => [0.7, 0.84, 1].map(v => v * k), neutro = k => [1, 0.95, 0.88].map(v => v * k);

/** Luz retangular de frente para um alvo. centro, alvo, largura, altura, cor. */
export function refletor(centro, alvo, larg, alt, e) {
  const n = alvo.map((v, i) => v - centro[i]), L = Math.hypot(...n), d = n.map(v => v / L), z = Math.abs(d[2]) > 0.98 ? [0, 1, 0] : [0, 0, 1];
  const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uni = a => a.map(v => v / Math.hypot(...a));
  const r = uni(cr(d, z)), u = cr(r, d), U = u.map(v => v * alt), V = r.map(v => v * larg); // u x r aponta para o alvo
  return { p: centro.map((v, i) => v - U[i] / 2 - V[i] / 2), u: V, v: U, e, ...(cr(V, U).reduce((t, v, i) => t + v * d[i], 0) < 0 ? { u: U, v: V } : {}) };
}

// ---- comando --------------------------------------------------------------------------------------
/**
 * node NN.mjs                 faz os quadros que faltam e grava MP4 e capa
 * node NN.mjs teste 0 1.5 4   só esses segundos, numa tira em scripts/.cache/amostras/
 * node NN.mjs texto           remonta texto e vídeo com os quadros 3D já prontos
 * filme: { cena } para filmar ou { cena, grupos, pesos } para misturar. O resto vai para exportarFilme.
 */
export async function produzir({ nome, w = 1080, h = 1350, dpr = 1, dur, filme, ...resto }) {
  const [modo, ...args] = process.argv.slice(2), total = Math.ceil(dur * FPS) + 1, quadro = s => Math.min(total - 1, Math.round(s * FPS));
  const so = modo === 'teste' ? (args.length ? args.map(Number) : [0, dur * 0.35, dur * 0.7, dur]) : null;
  // luz por luz, o teste usa menos amostras e outra pasta, para não gravar por cima do quadro final
  const pasta3d = so && filme?.grupos ? `${nome}-teste` : nome, leve = g => Object.fromEntries(Object.entries(g).map(([n, v]) => [n, { ...v, amostras: Math.ceil((v.amostras ?? 500) * 0.3) }]));
  if (filme && modo !== 'texto') await (filme.grupos ? misturar : filmar)(pasta3d, { w: Math.round(w * dpr), h: Math.round(h * dpr), quadros: total, ...filme, ...(so ? { so: [...new Set(so.map(quadro))], ...(filme.grupos ? { grupos: leve(filme.grupos) } : {}) } : {}) });
  const fundo = filme ? s => join(QUADROS, pasta3d, `${String(quadro(s)).padStart(4, '0')}.jpg`) : undefined;
  const r = await exportarFilme(nome, { w, h, dpr, dur, ...(fundo ? { fundo } : {}), ...resto, ...(so ? { so } : {}) });
  if (!so) return;
  const alt = 900, larg = Math.round(alt * w / h), pasta = 'scripts/.cache/amostras';
  mkdirSync(pasta, { recursive: true });
  await sharp({ create: { width: so.length * (larg + 14) + 14, height: alt + 28, channels: 3, background: '#7d7d7d' } }).composite(await Promise.all(r.map(async (b, i) => ({ input: await sharp(b).resize(larg, alt).toBuffer(), left: 14 + i * (larg + 14), top: 14 })))).jpeg({ quality: 88 }).toFile(`${pasta}/${nome.slice(0, 2)}.jpg`);
  console.log(`${pasta}/${nome.slice(0, 2)}.jpg`);
}
