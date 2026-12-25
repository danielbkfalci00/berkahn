// Molde antigo, usado só pelo carrossel 03 (21/12/2026). O Bruno reprovou o molde repetido em 22/12: peça nova usa paginas.mjs.
// Carrossel do LinkedIn em PDF, na mesma linguagem dos gráficos (1920x1080). Rodar da raiz do repositório.
// slides: [{ titulo: [linhas], sub, direita: html, fonte?, classe? }]. classe vai na <section>, para ajuste de um slide só. Saída: <nome>.pdf e um PNG por slide em <nome>/.
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { CHROME, fonte, W, H } from './base.mjs';

const ALTURA_LINHA = 119, TOPO_SUB = 154;

const slide = s => `<section class="${s.classe ?? ''}"><h2 class="esq">${s.titulo.join('<br>')}</h2>
<p class="esq sub" style="top:${TOPO_SUB + s.titulo.length * ALTURA_LINHA}px">${s.sub}</p>${s.direita}
${s.fonte ? `<p class="dir fonte">${s.fonte}</p>` : ''}<p class="esq marca">berkahn.com.br</p></section>`;

const pagina = (slides, css) => `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>
@font-face{font-family:Manrope;src:url(data:font/woff2;base64,${fonte});font-weight:200 800}
@page{size:${W}px ${H}px;margin:0}*{margin:0;box-sizing:border-box}
body{font-family:Manrope;color:#000;-webkit-print-color-adjust:exact}
section{position:relative;width:${W}px;height:${H}px;background:#F4F2EC;overflow:hidden;break-after:page}
section:last-child{break-after:auto}
.esq{position:absolute;left:110px;width:700px}.dir{position:absolute;left:880px;width:930px}
h2{top:118px;font-size:112px;line-height:1.06;font-weight:600;letter-spacing:-.05em;white-space:nowrap}
.sub{font-size:40px;line-height:1.35;font-weight:500;color:#4D4D4D;letter-spacing:-.02em}
.fonte{bottom:110px;font-size:25px;line-height:1.4;font-weight:500;color:#666;letter-spacing:-.01em}
.marca{top:938px;font-size:34px;font-weight:700;letter-spacing:-.02em}
${css}</style>${slides.map(slide).join('')}</html>`;

export async function exportarCarrossel(nome, slides, css = '') {
  const base = resolve('Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos', nome);
  mkdirSync(base, { recursive: true });
  const nav = await puppeteer.launch({ executablePath: CHROME, headless: true });
  try {
    const p = await nav.newPage();
    await p.setViewport({ width: W, height: H });
    await p.setContent(pagina(slides, css), { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.load('600 40px Manrope').then(() => document.fonts.ready));
    await p.pdf({ path: `${base}.pdf`, width: `${W}px`, height: `${H}px`, printBackground: true, preferCSSPageSize: true });
    for (const [i, secao] of (await p.$$('section')).entries()) {
      await secao.screenshot({ path: `${base}/${String(i + 1).padStart(2, '0')}.png` });
    }
    console.log(nome, slides.length, 'slides');
  } finally {
    await nav.close();
  }
}
