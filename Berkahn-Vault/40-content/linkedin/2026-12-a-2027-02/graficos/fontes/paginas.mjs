// Carrosséis do LinkedIn em páginas livres. Rodar da raiz do repositório.
// Não existe molde de slide: cada carrossel desenha as próprias páginas, no formato que o assunto pede.
//
// Fixo em todos, para a pessoa reconhecer a Berkahn:
//   Manrope, com título grande em peso 300 · preto, branco e off-white, cor só da fotografia ou do material
//   assinatura embaixo à esquerda · painel de progresso embaixo à direita · marcador quadrado · canto vivo e traço grosso
// Varia de um para outro: formato da página, tipo de imagem, composição e fundo.
//
// Texto nunca abaixo de 34 px em página de 1080 de largura, que no celular dá 12 px. A exportação avisa se passar disso.
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { CHROME, fonte } from './base.mjs';
import { WORDMARK } from './marca.mjs';

const SAIDA = 'Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos';
export const MARGEM = 72;
const MINIMO = 34;

/** Painel de parede montado conforme a pessoa passa os slides: a guia embaixo e um montante por slide. No último, fecha em cima. */
const painel = (i, n) => {
  const passo = 26, larg = passo * (n - 1) + 6, alt = 44;
  const montantes = Array.from({ length: i + 1 }, (_, k) => `<rect x="${k * passo}" y="0" width="6" height="${alt}"/>`).join('');
  return `<svg class="painel" width="${larg}" height="${alt}" viewBox="0 0 ${larg} ${alt}" fill="currentColor">
<rect y="${alt - 6}" width="${larg}" height="6" opacity=".32"/><rect y="${alt - 6}" width="${i * passo + 6}" height="6"/>
${montantes}${i === n - 1 ? `<rect width="${larg}" height="6"/>` : ''}</svg>`;
};

export const assinatura = (i, n) => `<footer><svg class="wm" viewBox="0 0 ${WORDMARK.w} ${WORDMARK.h}" fill="currentColor">
<path fill-rule="evenodd" d="${WORDMARK.d}"/></svg>${painel(i, n)}</footer>`;

/** Número do ponto, o mesmo quadrado na foto e na lista. Com deslocamento, puxa uma haste até o lugar exato. */
export const marcador = (n, x, y, [dx, dy] = [0, 0], lado = 78) => {
  const cx = x + dx, cy = y + dy;
  const haste = dx || dy ? `<svg class="haste"><path d="M${x} ${y}L${cx} ${cy}"/><rect x="${x - 9}" y="${y - 9}" width="18" height="18"/></svg>` : '';
  return `${haste}<b class="mq" style="left:${cx - lado / 2}px;top:${cy - lado / 2}px;width:${lado}px;height:${lado}px;font-size:${lado * 0.52}px">${n}</b>`;
};

export const lista = (itens, estilo = '') => `<ol class="lt" style="${estilo}">${itens.map(([n, t]) => `<li><b class="mq">${n}</b><span>${t}</span></li>`).join('')}</ol>`;
export const titulo = (linhas, topo, corpo = 112, estilo = '') => `<h2 class="tit" style="top:${topo}px;font-size:${corpo}px;${estilo}">${linhas.join('<br>')}</h2>`;
export const veu = (topo, altura, de, ate) => `<i class="veu" style="top:${topo}px;height:${altura}px;background:linear-gradient(180deg,${de},${ate})"></i>`;
export const img = (f, estilo = '') => `<img class="ft" src="${f.src}" style="width:${f.w}px;height:${f.h}px;${estilo}">`;

/**
 * Recorta e trata a foto, para imagens de origens diferentes parecerem da mesma série.
 * corte: [x, y, largura, altura] em pixels do original. Devolve a imagem e em(x, y), que leva um ponto do original para a página.
 */
export async function foto(arquivo, { corte, w, h, brilho = 1, satur = 0.9, contraste = 1.06, tom = [1, 1, 1], gira = 0, nitidez = 0 }) {
  let base = await sharp(arquivo).rotate().toBuffer();
  if (gira) base = await sharp(base).rotate(gira, { background: '#000' }).toBuffer();
  const meta = await sharp(base).metadata();
  const [x, y, cw, ch] = (corte ?? [0, 0, meta.width, meta.height]).map(Math.round);
  const densidade = Math.min(1.5, Math.max(1, cw / w));
  let saida = sharp(base).extract({ left: x, top: y, width: cw, height: ch })
    .resize(Math.round(w * densidade), Math.round(h * densidade), { fit: 'cover', kernel: 'lanczos3' })
    .removeAlpha().modulate({ saturation: satur, brightness: brilho }).linear(tom.map(t => t * contraste), tom.map(() => -128 * (contraste - 1)));
  if (nitidez) saida = saida.sharpen(nitidez);
  const jpeg = await saida.jpeg({ quality: 88, chromaSubsampling: '4:4:4' }).toBuffer();
  const e = Math.max(w / cw, h / ch), ox = (cw * e - w) / 2, oy = (ch * e - h) / 2;
  return { src: `data:image/jpeg;base64,${jpeg.toString('base64')}`, w, h, em: (sx, sy) => [Math.round((sx - x) * e - ox), Math.round((sy - y) * e - oy)] };
}

/** Parte fixa do desenho, igual em carrossel e vídeo. */
export const identidade = (w, h) => `@font-face{font-family:Manrope;src:url(data:font/woff2;base64,${fonte});font-weight:200 800}
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:Manrope;-webkit-print-color-adjust:exact;-webkit-font-smoothing:antialiased}
.pg{position:relative;width:${w}px;height:${h}px;overflow:hidden;break-after:page}.pg:last-child{break-after:auto}
.preto{background:#000;color:#fff}.branco{background:#fff;color:#000}.claro{background:#F4F2EC;color:#000}
.ft,.veu,.tit,.txt,.lt,.haste,.pg>.mq,.abs{position:absolute}.ft{display:block;object-fit:cover}
.veu{left:-2px;right:-2px}
.tit{left:${MARGEM}px;font-weight:300;letter-spacing:-.052em;line-height:1.03;white-space:nowrap}
.txt{left:${MARGEM}px;font-size:38px;font-weight:500;letter-spacing:-.022em;line-height:1.36}
.mq{display:grid;place-items:center;background:#fff;color:#000;font-weight:700;letter-spacing:-.04em;line-height:1}
.branco .mq,.claro .mq{background:#000;color:#fff}
.haste{left:0;top:0;width:${w}px;height:${h}px;overflow:visible}.haste path{stroke:#fff;stroke-width:6;fill:none}.haste rect{fill:#fff}
.lt{list-style:none;left:${MARGEM}px;right:${MARGEM}px}
.lt li{display:grid;grid-template-columns:54px 1fr;gap:24px;align-items:center;font-size:38px;font-weight:500;letter-spacing:-.025em;line-height:1.22;padding:5px 0}
.lt .mq{width:54px;height:54px;font-size:34px;align-self:start}
footer{position:absolute;left:${MARGEM}px;right:${MARGEM}px;bottom:58px;height:44px;display:flex;justify-content:space-between;align-items:flex-end}
.wm{height:29px;width:${(29 * WORDMARK.w / WORDMARK.h).toFixed(1)}px;display:block}.painel{display:block}`;

const documento = (w, h, paginas, css) => `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>@page{margin:0}
${identidade(w, h)}
${css}</style>${paginas.map((p, i) => `<section class="pg ${p.fundo ?? 'preto'} ${p.classe ?? ''}">${p.html}${assinatura(i, paginas.length)}</section>`).join('')}</html>`;

/** Roda na página: texto que sai do quadro, encosta na assinatura ou fica pequeno demais para o celular. */
const conferir = (w, minimo) => [...document.querySelectorAll('.pg')].flatMap((s, i) => {
  const o = s.getBoundingClientRect(), pe = s.querySelector('footer').getBoundingClientRect();
  return [...s.querySelectorAll('.tit,.txt,.lt li,[data-t]')].flatMap(e => {
    const r = e.getBoundingClientRect(), corpo = parseFloat(getComputedStyle(e).fontSize) * 1080 / w, f = [];
    const quem = `slide ${i + 1}, "${e.textContent.trim().slice(0, 36)}"`;
    if (r.left < o.left || r.right > o.right || r.top < o.top || r.bottom > o.bottom) f.push(`${quem} sai da página`);
    else if (r.bottom > pe.top - 12) f.push(`${quem} encosta na assinatura`);
    if (corpo < minimo - 0.1) f.push(`${quem} com ${corpo.toFixed(0)} px`);
    return f;
  });
});

/**
 * Junta foto e degradê numa imagem só, nas páginas que têm degradê. No PDF o degradê vira máscara de transparência,
 * e alguns leitores deixam um fio claro na borda direita. Texto e traços seguem vetoriais, por cima.
 */
async function achatarFundo(p, w, h) {
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 1.5 });
  await p.addStyleTag({ content: '.so-fundo * { visibility: hidden } .pg.so-fundo > .ft, .pg.so-fundo > .veu { visibility: visible }' });
  for (const s of await p.$$('.pg')) {
    if (!await s.evaluate(e => Boolean(e.querySelector('.veu')))) continue;
    await s.evaluate(e => e.classList.add('so-fundo'));
    const jpeg = Buffer.from(await s.screenshot({ type: 'jpeg', quality: 91 })).toString('base64');
    await s.evaluate(async (e, dados) => {
      const junto = new Image();
      junto.className = 'ft';
      junto.src = `data:image/jpeg;base64,${dados}`;
      junto.style.cssText = 'left:0;top:0;width:100%;height:100%';
      await junto.decode();
      e.classList.remove('so-fundo');
      for (const x of e.querySelectorAll(':scope > .ft, :scope > .veu')) x.style.display = 'none';
      e.prepend(junto);
    }, jpeg);
  }
  await p.setViewport({ width: w, height: h });
}

/** paginas: [{ html, fundo: 'preto' | 'branco' | 'claro', classe? }]. Gera <nome>.pdf e um PNG por página em <nome>/. */
export async function exportarPaginas(nome, { w = 1080, h = 1350, paginas, css = '' }) {
  const base = resolve(SAIDA, nome);
  mkdirSync(base, { recursive: true });
  const nav = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 300000 });
  try {
    const p = await nav.newPage();
    await p.setViewport({ width: w, height: h });
    await p.setContent(documento(w, h, paginas, css), { waitUntil: 'load', timeout: 120000 });
    await p.evaluate(() => Promise.all(['300 100px Manrope', '500 40px Manrope', '700 40px Manrope'].map(f => document.fonts.load(f))).then(() => document.fonts.ready));
    await achatarFundo(p, w, h);
    const falhas = await p.evaluate(conferir, w, MINIMO);
    if (falhas.length) console.warn(`${nome}: conferir\n  ${falhas.join('\n  ')}`);
    // 1 px vira 1 ponto. Em 1:1 com o CSS, 1350 px dão 1012,5 pontos, o Chrome arredonda e sobra um fio branco embaixo.
    const ponto = 4 / 3;
    await p.pdf({ path: `${base}.pdf`, width: `${w * ponto}px`, height: `${h * ponto}px`, scale: ponto, printBackground: true, preferCSSPageSize: false, margin: { top: 0, right: 0, bottom: 0, left: 0 }, timeout: 180000 });
    for (const [i, s] of (await p.$$('.pg')).entries()) await sharp(await s.screenshot()).png({ palette: true, quality: 95, effort: 5 }).toFile(`${base}/${String(i + 1).padStart(2, '0')}.png`); // só para consulta, o que sobe é o PDF
    console.log(nome, paginas.length, 'slides', `${w}x${h}`);
  } finally {
    await nav.close();
  }
}
