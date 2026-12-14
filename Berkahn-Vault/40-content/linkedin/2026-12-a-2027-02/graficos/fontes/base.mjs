// Motor comum dos gráficos animados do LinkedIn (horizontal, 1920x1080): gera PNG, MP4 e GIF da mesma cena.
// Rodar da raiz do repositório. Precisa de Chrome instalado e ffmpeg no PATH.
// Faixa segura: os controles do player cobrem o que passa de y=880. Ali fica só a assinatura.
// O primeiro quadro é sempre o gráfico completo, porque o LinkedIn o usa como capa.
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

export const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
export const fonte = readFileSync('node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2').toString('base64');
export const W = 1920, H = 1080;
const FPS_MP4 = 30, FPS_GIF = 25;
const ABRE = 0.8, SAI = 0.5, TITULO = 0.5, FECHA = 4;

const pagina = ({ titulo, subtitulo, corpo, css = '', fonteDados, fonteLonga = false, seek }) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Manrope;src:url(data:font/woff2;base64,${fonte});font-weight:200 800}
*{margin:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;background:#F4F2EC;color:#000;font-family:Manrope;position:relative;overflow:hidden;-webkit-font-smoothing:antialiased}
.esq{position:absolute;left:110px;width:700px}.dir{position:absolute;left:880px;width:930px}
h1{top:118px;font-size:112px;line-height:1.06;font-weight:600;letter-spacing:-.05em}
h1 span{display:block;overflow:hidden;padding-bottom:.14em;margin-bottom:-.14em}h1 i{display:block;font-style:normal;white-space:nowrap}
.sub{top:510px;font-size:40px;line-height:1.35;font-weight:500;color:#4D4D4D;letter-spacing:-.02em}
.fonte{bottom:217px;font-size:27px;font-weight:500;color:#666;letter-spacing:-.01em}.fonte.longa{font-size:23px;line-height:1.4}
.marca{top:938px;font-size:34px;font-weight:700;letter-spacing:-.02em}
${css}</style><h1 class="esq">${titulo.map(l => `<span><i>${l}</i></span>`).join('')}</h1>
<p class="esq sub">${subtitulo}</p>${corpo}<p class="dir fonte${fonteLonga ? ' longa' : ''}">${fonteDados}</p><p class="esq marca">berkahn.com.br</p>
<script>
const clamp=t=>Math.min(1,Math.max(0,t)), sai=t=>1-(1-clamp(t))**5, todos=s=>[...document.querySelectorAll(s)];
const num=(v,c=2)=>v.toLocaleString('pt-BR',{minimumFractionDigits:c,maximumFractionDigits:c});
const cena=${seek};
// t: segundos desde a entrada; k: 1 = cena presente, 0 = cena recolhida (fase de saída)
window.seek=(t,k)=>{
  todos('h1 i').forEach((e,i)=>{const p=sai((t-i*.09)/.8);e.style.transform='translateY('+((1-p)*112-(1-k)*112)+'%)'});
  const s=sai((t-.3)/.7);todos('.sub').forEach(e=>{e.style.opacity=s*k;e.style.transform='translateY('+(1-s)*16+'px)'});
  cena(t-${TITULO},k);
};</script>`;

/** duracao: segundos que os dados levam para entrar, depois do título. */
export async function exportar(nome, cena, duracao) {
  const base = resolve('Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos', nome);
  const tmp = mkdtempSync(join(tmpdir(), 'grafico-'));
  const nav = await puppeteer.launch({ executablePath: CHROME, headless: true });
  try {
    const p = await nav.newPage();
    await p.setViewport({ width: W, height: H });
    await p.setContent(pagina(cena));
    await p.evaluate(() => document.fonts.load('600 40px Manrope').then(() => document.fonts.ready));
    const foto = async (t, k, arq) => {
      await p.evaluate((...a) => window.seek(...a), t, k);
      await p.screenshot({ path: arq });
      return arq;
    };
    await foto(99, 1, base + '.png');

    const movimento = async (fps, prefixo) => {
      const nSai = Math.round(SAI * fps), nEntra = Math.round((duracao + TITULO) * fps), arqs = [];
      for (let i = 1; i <= nSai + nEntra; i++) {
        const arq = join(tmp, `${prefixo}${String(i).padStart(4, '0')}.png`);
        arqs.push(i <= nSai ? await foto(99, 1 - (i / nSai) ** 3, arq) : await foto((i - nSai) / fps, 1, arq));
      }
      return arqs;
    };
    await movimento(FPS_MP4, 'm');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-loop', '1', '-framerate', FPS_MP4, '-t', ABRE, '-i', base + '.png',
      '-framerate', FPS_MP4, '-i', join(tmp, 'm%04d.png'), '-filter_complex',
      `[0]format=rgb24[a];[1]format=rgb24[b];[a][b]concat=n=2:v=1,tpad=stop_mode=clone:stop_duration=${FECHA},scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`,
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
      '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', '-movflags', '+faststart', base + '.mp4']);

    const meio = await movimento(FPS_GIF, 'g');
    const delay = [ABRE * 1000, ...meio.map(() => 1000 / FPS_GIF), 3000];
    // Reduz quadro a quadro: redimensionar a animação já unida a colapsa em um quadro só.
    const quadros = await Promise.all([base + '.png', ...meio, base + '.png'].map(a => sharp(a).resize({ width: 1280 }).png().toBuffer()));
    await sharp(quadros, { join: { animated: true } }).gif({ loop: 0, delay, colours: 64, dither: 0 }).toFile(base + '.gif');
    console.log(nome, 'ok');
  } finally {
    await nav.close();
    rmSync(tmp, { recursive: true, force: true });
  }
}
