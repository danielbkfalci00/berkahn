// Motores de vídeo do LinkedIn. MP4 mudo, com o texto na tela, porque o feed toca sem som. Rodar da raiz do repositório; precisa de ffmpeg no PATH.
//   exportarFilme  vídeos de gráfico desde 23/12/2026: quadros 3D de cena3d.mjs (ou foto) no fundo, texto e traço por cima, identidade de paginas.mjs
//   exportarVideo  só o vídeo 10 (laje seca, horizontal)
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { CHROME, W, H } from './base.mjs';
import { identidade } from './paginas.mjs';
import { WORDMARK } from './marca.mjs';

export const FPS = 30;
// Sem accurate_rnd o ffmpeg escurece de 2 a 3 níveis e puxa o cinza para o verde.
const COR = 'scale=in_color_matrix=bt601:in_range=pc:out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709';
const ABRE = 0.8, PASTA = 'Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos';

// ---- filme ----------------------------------------------------------------------------------------
/** O painel de parede dos carrosséis, montado conforme o vídeo anda: sobe um montante de cada vez e fecha em cima no fim. */
const painelVivo = n => {
  const passo = 26, larg = passo * (n - 1) + 6, alt = 44;
  return `<svg class="painel" width="${larg}" height="${alt}" viewBox="0 0 ${larg} ${alt}" fill="currentColor"><rect y="${alt - 6}" width="${larg}" height="6" opacity=".32"/>
<rect id="guia" y="${alt - 6}" width="0" height="6"/>${Array.from({ length: n }, (_, k) => `<rect class="mont" x="${k * passo}" width="6" height="${alt}" y="0"/>`).join('')}<rect id="topo" width="0" height="6" data-l="${larg}"/></svg>`;
};

/** Funções que toda cena pode usar dentro da página. */
const AJUDA = `
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), faixa=(t,a,b)=>clamp((t-a)/(b-a)), misto=(a,b,k)=>a+(b-a)*k;
const sai=t=>1-(1-clamp(t))**4, vai=t=>{t=clamp(t);return t<.5?4*t*t*t:1-(-2*t+2)**3/2}, todos=s=>[...document.querySelectorAll(s)], um=s=>document.querySelector(s);
const num=(v,c=0)=>v.toLocaleString('pt-BR',{minimumFractionDigits:c,maximumFractionDigits:c});
const ver=(e,k,dy=0)=>{e=typeof e==='string'?um(e):e;if(!e)return;e.style.opacity=k;e.style.visibility=k<.004?'hidden':'visible';if(dy)e.style.transform='translateY('+((1-k)*dy).toFixed(2)+'px)'};
// linhas do título sobem de trás de uma máscara
const subir=(s,t,passo=.09,d=.7)=>todos(s+' .ln>i').forEach((e,i)=>{const k=sai((t-i*passo)/d);e.style.transform='translateY('+((1-k)*108).toFixed(2)+'%)'});`;

/** Título em linhas mascaradas, para subir. */
export const tituloVivo = (linhas, topo, corpo = 112, estilo = '', id = '') => `<h2 class="tit" ${id ? `id="${id}"` : ''} style="top:${topo}px;font-size:${corpo}px;${estilo}">${linhas.map(l => `<span class="ln"><i>${l}</i></span>`).join('')}</h2>`;

const documento = ({ w, h, dpr, claro, css = '', html, seek, montantes }) => `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>${identidade(w, h)}
#quadro{position:absolute;left:0;top:0;width:${w}px;height:${h}px;display:block}.ln{display:block;overflow:hidden;padding:.06em .08em .2em 0;margin:-.06em -.08em -.2em 0}.ln>i{display:block;font-style:normal}
svg.abs{left:0;top:0;overflow:visible}${css}</style><section class="pg ${claro ? 'claro' : 'preto'}"><canvas id="quadro" width="${Math.round(w * dpr)}" height="${Math.round(h * dpr)}"></canvas>${html}
<footer><svg class="wm" viewBox="0 0 ${WORDMARK.w} ${WORDMARK.h}" fill="currentColor"><path fill-rule="evenodd" d="${WORDMARK.d}"/></svg>${painelVivo(montantes)}</footer></section>
<script>${AJUDA}
const cena=${seek}, tela=um('#quadro').getContext('2d'), N=${montantes};
const painel=k=>{const x=k*(N-1);um('#guia').setAttribute('width',Math.min(26*(N-1)+6,x*26+6));todos('.mont').forEach((e,i)=>{const s=sai((x-i+.35)/.7);e.style.transform='translateY('+(44*(1-s)).toFixed(2)+'px) scaleY('+s.toFixed(4)+')'});
  const f=sai((k-.965)/.035),e=um('#topo');e.setAttribute('width',f*e.dataset.l)};
window.seek=async(s,k,src)=>{if(src){const im=new Image();im.src=src;await im.decode();tela.drawImage(im,0,0,tela.canvas.width,tela.canvas.height)}await cena(s);painel(k)};
</script></html>`;

/** Texto que sai do quadro, encosta na assinatura ou fica pequeno demais para o celular. */
const conferirFilme = (w, minimo) => {
  const o = document.querySelector('.pg').getBoundingClientRect(), pe = document.querySelector('footer').getBoundingClientRect(), f = [];
  for (const e of document.querySelectorAll('.tit,.txt,.lt li,[data-t]')) {
    let v = 1; for (let x = e; x && x.style; x = x.parentElement) v *= parseFloat(getComputedStyle(x).opacity);
    if (v < 0.1 || getComputedStyle(e).visibility === 'hidden') continue;
    const r = e.getBoundingClientRect(), corpo = parseFloat(getComputedStyle(e).fontSize) * 1080 / w * (e.dataset.escala ?? 1), quem = `"${e.textContent.trim().slice(0, 34)}"`;
    if (r.left < o.left || r.right > o.right || r.top < o.top || r.bottom > o.bottom) f.push(`${quem} sai do quadro`);
    else if (r.bottom > pe.top - 8 && r.left < pe.right) f.push(`${quem} encosta na assinatura`);
    if (corpo < minimo - 0.1) f.push(`${quem} com ${corpo.toFixed(0)} px`);
  }
  return f;
};

/**
 * dur: segundos da história. O vídeo abre com a capa parada (o fim da história, que o LinkedIn usa de miniatura), volta rápido ao começo e conta tudo; assim ele emenda.
 * fundo(s): arquivo do quadro no segundo s, ou null. seek: função em texto, (s) => {...}, que põe texto e traço no lugar.
 * capaEm: segundo do fundo usado na capa, quando o último não é o melhor (fogo, fumaça).
 * dpr: densidade. O horizontal é desenhado em 1200 x 675 com dpr 1,6, para a letra e a assinatura saírem do tamanho certo no celular.
 * so: lista de segundos, para revisar sem gravar o vídeo; devolve os JPEGs.
 */
export async function exportarFilme(nome, { w = 1080, h = 1350, dpr = 1, dur, volta = 0.7, claro = false, montantes = 10, fundo = () => null, capaEm = dur, css, html, seek, so }) {
  const base = resolve(PASTA, nome), t0 = Date.now();
  const nav = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 300000 });
  try {
    const p = await nav.newPage();
    await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr });
    await p.setContent(documento({ w, h, dpr, claro, css, html, seek, montantes }), { waitUntil: 'load', timeout: 120000 });
    await p.evaluate(() => Promise.all(['300 100px Manrope', '500 40px Manrope', '700 40px Manrope'].map(f => document.fonts.load(f))).then(() => document.fonts.ready));
    let atual = null;
    const quadro = async (s, k, sFundo = s) => {
      const arq = fundo(Math.min(sFundo, dur - 1e-4)), src = arq && arq !== atual ? `data:image/jpeg;base64,${readFileSync(arq).toString('base64')}` : null;
      atual = arq ?? atual;
      await p.evaluate((s, k, src) => window.seek(s, k, src), s, k, src);
      return Buffer.from(await p.screenshot({ type: 'jpeg', quality: 97 }));
    };
    if (so) { const r = []; for (const s of so) { r.push(await quadro(s, s / dur)); const f = await p.evaluate(conferirFilme, w, 34); if (f.length) console.warn(`${nome}, ${s} s: ${f.join('; ')}`); } return r; }

    const capa = await quadro(dur, 1, capaEm), falhas = await p.evaluate(conferirFilme, w, 34);
    if (falhas.length) console.warn(`${nome}, capa: ${falhas.join('; ')}`);
    await sharp(capa).png({ palette: true, quality: 95, effort: 5 }).toFile(`${base}.png`);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-vf', COR, '-c:v', 'libx264', '-profile:v', 'high', '-crf', '19', '-preset', 'slow', '-x264-params', 'aq-mode=3', '-movflags', '+faststart', `${base}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
    const fim = new Promise((ok, erro) => ff.on('close', c => (c ? erro(new Error(`ffmpeg saiu com ${c}`)) : ok())));
    const mandar = b => new Promise(ok => (ff.stdin.write(b) ? ok() : ff.stdin.once('drain', ok)));
    for (let i = 0; i < Math.round(ABRE * FPS); i++) await mandar(capa);
    const n = Math.round((volta + dur) * FPS), suave = x => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
    for (let i = 0; i < n; i++) {
      const t = i / FPS, s = t < volta ? dur * (1 - suave(t / volta)) : t - volta;
      await mandar(await quadro(s, t < volta ? 1 - suave(t / volta) : s / dur));
    }
    ff.stdin.end();
    await fim;
    console.log(nome, `${(ABRE + volta + dur).toFixed(1)} s, ${Math.round(w * dpr)}x${Math.round(h * dpr)}, pronto em ${((Date.now() - t0) / 60000).toFixed(1)} min`);
  } finally {
    await nav.close();
  }
}

// ---- vídeo 10 ---------------------------------------------------------------------------------------
// A página precisa expor window.seek(t, capa): t em segundos; capa = true desenha o quadro de capa.
export async function exportarVideo(nome, html, duracao) {
  const base = resolve(PASTA, nome);
  const tmp = mkdtempSync(join(tmpdir(), 'video-'));
  const nav = await puppeteer.launch({ executablePath: CHROME, headless: true });
  try {
    const p = await nav.newPage();
    await p.setViewport({ width: W, height: H });
    await p.setContent(html);
    await p.evaluate(() => document.fonts.load('600 40px Manrope').then(() => document.fonts.ready));
    await p.evaluate(() => window.pronto); // cenas com imagens expõem uma promessa de carregamento
    await p.evaluate(() => window.seek(0, true));
    await p.screenshot({ path: base + '.png' });
    const n = Math.round(duracao * FPS);
    for (let i = 0; i < n; i++) {
      await p.evaluate(t => window.seek(t, false), i / FPS);
      await p.screenshot({ path: join(tmp, `q${String(i).padStart(5, '0')}.png`) });
    }
    // O primeiro trecho é a capa parada, porque o LinkedIn usa o primeiro quadro como miniatura.
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-loop', '1', '-framerate', FPS, '-t', ABRE, '-i', base + '.png',
      '-framerate', FPS, '-i', join(tmp, 'q%05d.png'), '-filter_complex',
      '[0]format=rgb24[a];[1]format=rgb24[b];[a][b]concat=n=2:v=1,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
      '-c:v', 'libx264', '-crf', '21', '-preset', 'slow', '-movflags', '+faststart', base + '.mp4']);
    console.log(nome, 'ok,', n, 'quadros');
  } finally {
    await nav.close();
    rmSync(tmp, { recursive: true, force: true });
  }
}

/** Abre o navegador e grava só alguns quadros, para revisar o desenho sem renderizar o vídeo inteiro. */
export async function amostras(nome, html, tempos) {
  const base = resolve(PASTA, nome);
  const nav = await puppeteer.launch({ executablePath: CHROME, headless: true });
  try {
    const p = await nav.newPage();
    await p.setViewport({ width: W, height: H });
    await p.setContent(html);
    await p.evaluate(() => document.fonts.load('600 40px Manrope').then(() => document.fonts.ready));
    await p.evaluate(() => window.pronto); // cenas com imagens expõem uma promessa de carregamento
    for (const t of tempos) {
      await p.evaluate(t => t === 'capa' ? window.seek(0, true) : window.seek(t, false), t);
      await p.screenshot({ path: `${base}-amostra-${String(t).replace('.', '_')}.png` });
    }
  } finally {
    await nav.close();
  }
}
