// Versão animada do gráfico 04. Uso: node 04-animado.mjs <pasta-de-trabalho> (precisa de ffmpeg no PATH).
// O GIF abre com o gráfico completo, para o quadro parado também servir; o MP4 abre vazio e termina completo.
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const WORK = process.argv[2];
const OUT = 'Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos/04-telhado-steel-frame-tipos-custo-m2';
const DATA = [['Termoacústica 30 mm', 277.05], ['Cerâmica capa e canal', 262.85], ['Telha de aço 0,5 mm', 128.88]];
const X0 = 70, X1 = 1010, VMAX = 300, FPS = 25;
const GROW = 1.1, STAGGER = 0.45, GROW_TOTAL = GROW + STAGGER * 2;
const X = v => X0 + (X1 - X0) * v / VMAX;
const clamp = t => Math.min(1, Math.max(0, t));
const easeOut = t => 1 - (1 - clamp(t)) ** 4;
const easeIn = t => clamp(t) ** 3;
const fmt = v => 'R$ ' + v.toFixed(2).replace('.', ',');

const frame = progress => {
  let grid = '';
  for (let v = 0; v <= VMAX; v += 50) grid += `<line x1="${X(v)}" x2="${X(v)}" y1="330" y2="960" stroke="#EDEDED" stroke-width="2"/><text x="${X(v)}" y="1000" font-size="28" fill="#666" text-anchor="middle">${v}</text>`;
  const bars = DATA.map(([name, value], i) => {
    const y = 350 + i * 200, v = value * progress[i], w = X(v) - X0;
    return `<text x="${X0 + 14}" y="${y + 34}" font-size="32" font-weight="700">${name}</text>
<rect x="${X0}" y="${y + 56}" width="${w}" height="84" fill="${i === 2 ? '#999' : '#1A1A1A'}"/>
<text x="${X(v) - 20}" y="${y + 110}" font-size="34" font-weight="800" fill="#FFF" text-anchor="end" opacity="${clamp((w - 200) / 90)}">${fmt(v)}</text>`;
  }).join('');
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" font-family="Manrope, 'Segoe UI', Arial, sans-serif">
<rect width="100%" height="100%" fill="#FFF"/>
<text x="70" y="120" font-size="56" font-weight="800">Quanto custa o telhado por m²</text>
<text x="70" y="172" font-size="30" fill="#4D4D4D">R$/m² de telhado inclinado (trama + telha)</text>
<text x="70" y="214" font-size="30" fill="#4D4D4D">São Paulo, jul/2026, desonerado, sem BDI</text>
${grid}<line x1="${X0}" x2="${X0}" y1="330" y2="960" stroke="#000" stroke-width="3"/>${bars}
<text x="540" y="1044" font-size="28" fill="#666" text-anchor="middle">R$ por m² de telhado</text>
<text x="70" y="1120" font-size="28" fill="#4D4D4D">Shingle: sem composição no SINAPI.</text>
<text x="70" y="1166" font-size="28" fill="#4D4D4D">Casa de referência de 250 m² com 318 m² de telhado.</text>
<text x="70" y="1252" font-size="28" fill="#666">Fonte: SINAPI/Caixa, ref. SP jul/2026, sem BDI.</text>
<text x="1010" y="1300" font-size="30" font-weight="800" text-anchor="end">berkahn.com.br</text></svg>`);
};
const grown = t => DATA.map((_, i) => easeOut((t - i * STAGGER) / GROW));
const full = DATA.map(() => 1);
const range = secs => Array.from({ length: Math.round(secs * FPS) }, (_, i) => (i + 1) / FPS);

const gif = [{ p: full, d: 0.8 }, ...range(0.36).map(t => ({ p: full.map(() => 1 - easeIn(t / 0.36)), d: 1 / FPS })),
  ...range(GROW_TOTAL).map(t => ({ p: grown(t), d: 1 / FPS })), { p: full, d: 3 }];
const mp4 = [{ p: full.map(() => 0), d: 0.3 }, ...range(GROW_TOTAL).map(t => ({ p: grown(t), d: 1 / FPS })), { p: full, d: 4 }];

const render = async (dir, steps) => {
  let list = '';
  for (const [i, { p, d }] of steps.entries()) {
    const n = String(i).padStart(3, '0') + '.png';
    await sharp(frame(p)).removeAlpha().png().toFile(`${WORK}/${dir}/${n}`);
    list += `file '${n}'\nduration ${d}\n`;
  }
  const last = String(steps.length - 1).padStart(3, '0') + '.png';
  writeFileSync(`${WORK}/${dir}/list.txt`, list + `file '${last}'\n`);
};
await render('gif', gif);
await render('mp4', mp4);
const pngs = gif.map((_, i) => `${WORK}/gif/${String(i).padStart(3, '0')}.png`);
await sharp(pngs, { join: { animated: true } }).gif({ loop: 0, delay: gif.map(s => Math.round(s.d * 1000)), colours: 64, dither: 0 }).toFile(OUT + '.gif');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-i', `${WORK}/mp4/list.txt`, '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-crf', '16', '-movflags', '+faststart', '-t', '6.3', OUT + '.mp4']);
