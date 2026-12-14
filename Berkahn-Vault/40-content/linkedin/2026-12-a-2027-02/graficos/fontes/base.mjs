// Motor comum dos gráficos animados do LinkedIn (1080x1350): gera PNG, MP4 e GIF da mesma cena.
// Rodar da raiz do repositório. Precisa de Chrome instalado e ffmpeg no PATH.
// Faixa segura: os controles do player cobrem o que passa de y=1110. Ali fica só a assinatura.
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const fonte = readFileSync('node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2').toString('base64');
const W = 1080, H = 1350, FPS_MP4 = 30, FPS_GIF = 25, SAIDA = 0.45;

const pagina = ({ titulo, subtitulo, corpo, css = '', fonteDados, seek }) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Manrope;src:url(data:font/woff2;base64,${fonte});font-weight:200 800}
*{margin:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;background:#F4F2EC;color:#000;font-family:Manrope;position:relative;overflow:hidden;-webkit-font-smoothing:antialiased}
.abs{position:absolute;left:80px;right:80px}
h1{top:84px;font-size:92px;line-height:1.08;font-weight:600;letter-spacing:-.045em}
h1 span{display:block;overflow:hidden;padding-bottom:.14em;margin-bottom:-.14em}h1 i{display:block;font-style:normal}
.sub{top:308px;font-size:34px;font-weight:500;color:#4D4D4D;letter-spacing:-.01em}
.fonte{top:1046px;font-size:25px;font-weight:500;color:#666;letter-spacing:-.005em}
.marca{top:1218px;font-size:30px;font-weight:700;letter-spacing:-.02em}
${css}</style><h1 class="abs">${titulo.map(l => `<span><i>${l}</i></span>`).join('')}</h1>
<p class="abs sub">${subtitulo}</p>${corpo}<p class="abs fonte">${fonteDados}</p><p class="abs marca">berkahn.com.br</p>
<script>
const clamp=t=>Math.min(1,Math.max(0,t)), sai=t=>1-(1-clamp(t))**5, todos=s=>[...document.querySelectorAll(s)];
const num=(v,c=2)=>v.toLocaleString('pt-BR',{minimumFractionDigits:c,maximumFractionDigits:c});
const cena=${seek};
// t: segundos da cena; k: 1 = cena normal, 0 = dados recolhidos; abertura: se o título também entra
window.seek=(t,k,abertura)=>{
  todos('h1 i').forEach((e,i)=>{const p=abertura?sai((t-i*.1)/.8):1;e.style.transform='translateY('+(1-p)*112+'%)'});
  const s=abertura?sai((t-.35)/.7):1;todos('.sub').forEach(e=>{e.style.opacity=s;e.style.transform='translateY('+(1-s)*16+'px)'});
  cena(abertura?t-.7:t,k);
};</script>`;

/** duracao: segundos que os dados levam para entrar, contados do início da cena. */
export async function exportar(nome, cena, duracao) {
  const base = resolve('Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos', nome);
  const tmp = mkdtempSync(join(tmpdir(), 'grafico-'));
  const nav = await puppeteer.launch({ executablePath: CHROME, headless: true });
  try {
    const p = await nav.newPage();
    await p.setViewport({ width: W, height: H });
    await p.setContent(pagina(cena));
    await p.evaluate(() => document.fonts.load('600 40px Manrope').then(() => document.fonts.ready));
    const foto = async (t, k, abertura, arq) => {
      await p.evaluate((...a) => window.seek(...a), t, k, abertura);
      await p.screenshot({ path: arq });
    };
    await foto(99, 1, false, base + '.png');

    const nMp4 = Math.round((duracao + 0.7) * FPS_MP4);
    for (let i = 0; i <= nMp4; i++) await foto(i / FPS_MP4, 1, true, join(tmp, `m${String(i).padStart(4, '0')}.png`));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', FPS_MP4, '-i', join(tmp, 'm%04d.png'),
      '-vf', 'tpad=stop_mode=clone:stop_duration=4,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
      '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', '-movflags', '+faststart', base + '.mp4']);

    // O GIF abre completo (serve parado), recolhe os dados e redesenha em laço.
    const passos = [[99, 1, 900]];
    const nSai = Math.round(SAIDA * FPS_GIF), nEntra = Math.round(duracao * FPS_GIF);
    for (let i = 1; i <= nSai; i++) passos.push([99, 1 - (i / nSai) ** 3, 40]);
    for (let i = 1; i <= nEntra; i++) passos.push([i / FPS_GIF, 1, 40]);
    passos.push([99, 1, 3000]);
    const arqs = [];
    for (const [i, [t, k]] of passos.entries()) { const a = join(tmp, `g${i}.png`); await foto(t, k, false, a); arqs.push(a); }
    await sharp(arqs, { join: { animated: true } }).gif({ loop: 0, delay: passos.map(x => x[2]), colours: 64, dither: 0 }).toFile(base + '.gif');
    console.log(nome, 'ok');
  } finally {
    await nav.close();
    rmSync(tmp, { recursive: true, force: true });
  }
}
