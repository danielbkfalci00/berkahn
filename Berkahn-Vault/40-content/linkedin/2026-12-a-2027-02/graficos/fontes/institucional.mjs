// Vídeo institucional do LinkedIn a partir de gravação de celular: corta, junta, recorta em 4:5, põe legenda, tarja e marca, e acerta o volume.
// Rodar da raiz do repositório. Precisa de Chrome instalado e ffmpeg no PATH. Cada vídeo tem a própria configuração; o exemplo comentado é institucional-I3.mjs.
//   node <pasta>/institucional.mjs <config.mjs|config.json>          grava o MP4
//   node <pasta>/institucional.mjs <config.mjs|config.json> 0 4.5    grava só esses segundos em JPEG, para acertar corte e legenda sem esperar o vídeo
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { CHROME } from './base.mjs';
import { assinatura, identidade, MARGEM } from './paginas.mjs';
import { FPS } from './video.mjs';

const w = 1080, h = 1350, MARCA = 2, MOVE = 0.45, VOLUME = -14, PICO = -1.5, HZ = 48000;
const PASTA = 'Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos';
const BT709 = 'setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709', FINO = 'flags=lanczos+accurate_rnd+full_chroma_int+full_chroma_inp';
const parar = f => { console.error(`Corrija antes de gravar:\n- ${f.join('\n- ')}`); process.exit(1); };
const ffmpeg = (...a) => execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...a.map(String)], { maxBuffer: 1 << 28 });

// ---- configuração ---------------------------------------------------------------------------------
const seg = t => { const [, a, b, c, d] = t.match(/(\d+):(\d+):(\d+)[,.](\d+)/); return +a * 3600 + +b * 60 + +c + +`0.${d}`; };
const lerSrt = arq => readFileSync(arq, 'utf8').replace(/^\uFEFF/, '').replace(/\r/g, '').split(/\n\s*\n/).flatMap(b => {
  const ls = b.trim().split('\n'), i = ls.findIndex(l => l.includes('-->'));
  if (i < 0) return [];
  const [inicio, fim] = ls[i].split('-->').map(seg);
  return [{ inicio, fim, texto: ls.slice(i + 1).join('\n').replace(/<[^>]+>|\{\\[^}]*\}/g, '').trim() }];
});

/** Mede o arquivo. Largura e altura já saem com a rotação do celular aplicada. */
function medir(arq) {
  const { streams, format } = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', arq], { maxBuffer: 1 << 26 }));
  const v = streams.find(s => s.codec_type === 'video' && !s.disposition?.attached_pic);
  if (!v) return null;
  const deitou = Math.abs(v.side_data_list?.find(d => d.rotation != null)?.rotation ?? 0) % 180 === 90;
  return {
    video: v.index, l: deitou ? v.height : v.width, a: deitou ? v.width : v.height, dur: +(v.duration ?? format.duration), trc: v.color_transfer,
    // O iPhone grava uma segunda faixa, de áudio espacial, que o ffmpeg não lê. Vale a primeira que ele reconhece.
    audio: streams.find(s => s.codec_type === 'audio' && s.codec_name && s.codec_name !== 'unknown')?.index,
  };
}

async function carregar(arq) {
  const c = arq.endsWith('.json') ? JSON.parse(readFileSync(arq, 'utf8')) : (await import(pathToFileURL(resolve(arq)))).default, f = [];
  if (!c.saida) f.push('falta "saida", o nome do arquivo final');
  if (!c.clipes?.length) f.push('falta "clipes"');
  const preencher = JSON.stringify(c).match(/"[^"]*PREENCHER[^"]*"/g);
  if (preencher) parar([`ainda há campo a preencher: ${[...new Set(preencher)].join(', ')}`]);

  let total = 0;
  const clipes = (c.clipes ?? []).map((q, i) => {
    const quem = `clipe ${i + 1} (${q.arquivo})`, caminho = resolve(c.pasta ?? '.', q.arquivo ?? '');
    if (!q.arquivo || !existsSync(caminho)) return void f.push(`${quem}: arquivo não encontrado em ${caminho}`);
    const m = medir(caminho);
    if (!m) return void f.push(`${quem}: não tem vídeo`);
    const entrada = q.entrada ?? 0, saida = q.saida ?? m.dur, n = Math.round((saida - entrada) * FPS);
    if (!(entrada >= 0 && n > 0)) f.push(`${quem}: a saída (${saida} s) precisa vir depois da entrada (${entrada} s)`);
    if (saida > m.dur + 0.1) f.push(`${quem}: a saída (${saida} s) passa do fim da gravação (${m.dur.toFixed(2)} s)`);
    const foco = { x: 0.5, y: 0.45, zoom: 1, ...q.foco };
    if (![foco.x, foco.y].every(v => v >= 0 && v <= 1) || !(foco.zoom >= 1)) f.push(`${quem}: foco x e y vão de 0 a 1, e zoom começa em 1`);
    const corte = Math.min(m.l, m.a * w / h) / foco.zoom;
    if (corte < 800) console.warn(`${quem}: o corte 4:5 aproveita só ${Math.round(corte)} px de largura e vai perder nitidez`);
    const r = { ...q, ...m, caminho, entrada, foco, n, inicio: total / FPS };
    total += n;
    return r;
  });
  const dur = total / FPS;
  if (dur < MARCA + 1 && !f.length) f.push(`o vídeo tem ${dur.toFixed(1)} s, curto demais para a marca no fim`);

  if (c.srt && c.legendas?.length) f.push('use "legendas" ou "srt", não os dois');
  if (c.srt && !existsSync(resolve(c.srt))) f.push(`legenda não encontrada: ${c.srt}`);
  const legendas = (c.srt && existsSync(resolve(c.srt)) ? lerSrt(resolve(c.srt)) : c.legendas ?? []).map(l => ({ ...l })).sort((a, b) => a.inicio - b.inicio);
  // A tarja sai antes da marca, porque as duas ficam no rodapé.
  const tarjas = (c.tarjas ?? []).map(t => ({ inicio: 0.6, fim: Math.min((t.inicio ?? 0.6) + 5, dur - MARCA), ...t }));
  if (!f.length) {
    for (const [tipo, lista] of [['legenda', legendas], ['tarja', tarjas]]) lista.forEach((l, i) => {
      const quem = `${tipo} ${i + 1} ("${(l.texto ?? l.nome ?? '').slice(0, 40)}")`;
      if (!(l.inicio >= 0 && l.fim > l.inicio)) f.push(`${quem}: início e fim inválidos`);
      else if (l.inicio >= dur || l.fim > dur + 0.5) f.push(`${quem}: passa do fim do vídeo (${dur.toFixed(2)} s)`);
      if (i && l.inicio < lista[i - 1].fim - 0.05) f.push(`${quem}: começa antes de a anterior terminar`);
      if (tipo === 'tarja' && !(l.nome && l.funcao)) f.push(`${quem}: falta nome ou função`);
      if (tipo === 'tarja' && l.fim > dur - MARCA + 0.01) f.push(`${quem}: precisa sair até ${(dur - MARCA).toFixed(2)} s, quando entra a marca`);
      if (tipo === 'legenda' && !l.texto?.trim()) f.push(`${quem}: sem texto`);
      if (/[\u2013\u2014]|\s-\s/.test([l.texto, l.nome, l.funcao].join(' '))) f.push(`${quem}: tem travessão`);
    });
  }
  if (f.length) parar(f);
  return { ...c, clipes, legendas, tarjas, total, dur };
}

// ---- imagem e som de cada clipe -------------------------------------------------------------------
/** Recorta em 4:5 no foco e leva para SDR bt709. A rotação do celular o ffmpeg já aplica ao abrir o arquivo. */
function filtroVideo({ foco, trc, brilho = 1 }) {
  const cw = `min(iw,ih*${w / h})/${foco.zoom}`, ch = `min(ih,iw*${h / w})/${foco.zoom}`;
  const corte = `crop=w='${cw}':h='${ch}':x='clip(iw*${foco.x}-ow/2,0,iw-ow)':y='clip(ih*${foco.y}-oh/2,0,ih-oh)'`;
  const hdr = { 'arib-std-b67': 'arib-std-b67', smpte2084: 'smpte2084' }[trc];
  const cor = hdr
    ? `scale=${w}:${h}:${FINO},format=yuv420p10le,zscale=tin=${hdr}:min=bt2020nc:pin=bt2020:rin=tv:t=linear:npl=${NPL},format=gbrpf32le,zscale=p=bt709,tonemap=mobius:desat=0:param=0.6,zscale=t=bt709:m=bt709:p=bt709:r=tv:d=error_diffusion,format=yuv420p`
    : `scale=${w}:${h}:out_color_matrix=bt709:out_range=tv:${FINO},format=yuv420p`;
  return `${corte},${cor}${brilho === 1 ? '' : `,eq=gamma=${brilho}`},setsar=1,${BT709}`;
}
const NPL = 203; // branco de referência do HDR (BT.2408): a pele fica na claridade que o celular mostra

function prepararClipe(c, arq) {
  const s = c.n / FPS, som = c.audio != null && !c.mudo, d = 0.012; // 12 ms de rampa em cada corte, para não estalar
  ffmpeg('-ss', c.entrada, '-t', s + 0.5, '-i', c.caminho, ...(som ? [] : ['-f', 'lavfi', '-i', `anullsrc=r=${HZ}:cl=stereo`]), '-filter_complex',
    `[0:${c.video}]fps=${FPS}:start_time=0,${filtroVideo(c)},tpad=stop=-1:stop_mode=clone,trim=end_frame=${c.n}[v];`
    + `[${som ? `0:${c.audio}` : '1:a'}]aresample=${HZ}:async=1:first_pts=0,aformat=sample_fmts=s16:channel_layouts=stereo,volume=${c.volume ?? 0}dB,apad,atrim=end_sample=${c.n * HZ / FPS},afade=t=in:d=${d},afade=t=out:st=${s - d}:d=${d}[a]`,
    '-map', '[v]', '-map', '[a]', '-map_metadata', -1, '-c:v', 'libx264', '-preset', 'ultrafast', '-qp', 10, '-bf', 0, '-video_track_timescale', 15360, '-c:a', 'pcm_s16le', arq);
}

/** Duas passagens de loudnorm: mede o vídeo montado e aplica o ganho. Sem som nenhum, a faixa segue muda. */
function filtroVolume(lista) {
  const alvo = `loudnorm=I=${VOLUME}:TP=${PICO}:LRA=11`;
  const { stderr } = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-f', 'concat', '-safe', '0', '-i', lista, '-vn', '-af', `${alvo}:print_format=json`, '-f', 'null', '-'], { encoding: 'utf8' });
  const m = JSON.parse(stderr.slice(stderr.lastIndexOf('{'), stderr.lastIndexOf('}') + 1));
  if (!(+m.input_i > -70)) return '';
  return `${alvo}:linear=true:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset},aresample=${HZ},`;
}

// ---- texto por cima -------------------------------------------------------------------------------
const limpo = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Legenda sempre na mesma altura, com ou sem tarja. A tarja e a marca dividem o rodapé, uma de cada vez. */
const documento = ({ legendas, tarjas, dur }) => `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>${identidade(w, h)}
html,body,.pg{background:transparent}
.lg{position:absolute;left:${MARGEM}px;right:${MARGEM}px;bottom:268px;text-align:center;font-size:50px;font-weight:600;letter-spacing:-.025em;line-height:68px;text-wrap:balance;visibility:hidden}
.lg span{background:rgba(0,0,0,.8);padding:0 .34em;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.tj{position:absolute;left:${MARGEM}px;bottom:100px;background:#F4F2EC;color:#000;padding:20px 34px 22px 30px;border-left:10px solid #000;white-space:nowrap;visibility:hidden}
.tj b,.tj i{display:block;font-style:normal}.tj b{font-size:46px;font-weight:700;letter-spacing:-.035em;line-height:1.14}.tj i{font-size:34px;font-weight:500;letter-spacing:-.02em;line-height:1.24;color:#4D4D4D}
#marca{position:absolute;inset:0;visibility:hidden}#marca footer .wm{height:46px;width:auto}</style>
<section class="pg preto"><div id="marca"><i class="veu" style="top:990px;height:360px;background:linear-gradient(180deg,transparent,rgba(0,0,0,.82) 74%)"></i>${assinatura(9, 10)}</div>
${legendas.map(l => `<p class="lg"><span>${limpo(l.texto.trim()).replace(/\n/g, '<br>')}</span></p>`).join('')}${tarjas.map(t => `<div class="tj"><b>${limpo(t.nome)}</b><i>${limpo(t.funcao)}</i></div>`).join('')}</section>
<script>const L=${JSON.stringify(legendas).replace(/</g, '\\u003c')},T=${JSON.stringify(tarjas).replace(/</g, '\\u003c')},D=${dur};
const clamp=x=>Math.min(1,Math.max(0,x)),sai=x=>1-(1-clamp(x))**4,todos=s=>[...document.querySelectorAll(s)],mostra=(e,v)=>e.style.visibility=v?'visible':'hidden';
// Devolve uma chave do estado: o quadro só é fotografado de novo quando ela muda.
window.seek=t=>{t+=1e-4;const k=[];
  todos('.lg').forEach((e,i)=>{const v=t>=L[i].inicio&&t<L[i].fim;mostra(e,v);if(v)k.push('l'+i)});
  todos('.tj').forEach((e,i)=>{const a=sai((t-T[i].inicio)/${MOVE}),b=sai((T[i].fim-t)/${MOVE}),p=Math.min(a,b),v=t>=T[i].inicio&&t<T[i].fim;mostra(e,v);if(!v)return;
    e.style.clipPath='inset(0 '+((1-p)*100).toFixed(2)+'% 0 0)';e.style.transform='translateX('+((p-1)*24).toFixed(2)+'px)';k.push('t'+i+p.toFixed(4))});
  const m=clamp((t-D+${MARCA})/.8),v=t>=D-${MARCA};mostra(document.querySelector('#marca'),v);
  if(v){document.querySelector('#marca').style.opacity=sai(m*1.6);document.querySelector('#marca .painel').style.clipPath='inset(0 '+((1-sai(m))*100).toFixed(2)+'% 0 0)';k.push('m'+m.toFixed(4))}
  return k.join()};</script></html>`;

/** Legenda com mais de duas linhas e tarja que sai do quadro. */
const conferir = (larg, margem) => [
  ...[...document.querySelectorAll('.lg')].flatMap((e, i) => (Math.round(e.offsetHeight / parseFloat(getComputedStyle(e).lineHeight)) > 2 || e.scrollWidth > e.clientWidth ? [`legenda ${i + 1} passa de duas linhas, divida em duas: "${e.textContent}"`] : [])),
  ...[...document.querySelectorAll('.tj')].flatMap(e => (e.offsetLeft + e.offsetWidth > larg - margem ? [`tarja larga demais, encurte: "${e.textContent}"`] : [])),
];

async function abrirTexto(c) {
  const nav = await puppeteer.launch({ executablePath: CHROME, headless: true });
  const p = await nav.newPage();
  await p.setViewport({ width: w, height: h });
  await p.setContent(documento(c));
  await p.evaluate(() => Promise.all([500, 600, 700].map(f => document.fonts.load(`${f} 40px Manrope`))).then(() => document.fonts.ready));
  const falhas = await p.evaluate(conferir, w, MARGEM);
  if (falhas.length) { await nav.close(); parar(falhas); }
  let chave, png;
  return { fechar: () => nav.close(), quadro: async t => {
    const k = await p.evaluate(t => window.seek(t), t);
    if (k !== chave) { png = Buffer.from(await p.screenshot({ type: 'png', omitBackground: true })); chave = k; }
    return png;
  } };
}

// ---- saída ----------------------------------------------------------------------------------------
async function amostras(c, tempos, texto) {
  const pasta = c.amostras ?? `scripts/.cache/amostras/${basename(c.saida)}`;
  mkdirSync(pasta, { recursive: true });
  for (const s of tempos) {
    const t = Math.min(Math.max(s, 0), c.dur - 1 / FPS), q = c.clipes.findLast(q => t >= q.inicio - 1e-6), arq = resolve(pasta, `${String(s).replace('.', '_')}.jpg`);
    const fundo = ffmpeg('-ss', q.entrada + t - q.inicio, '-i', q.caminho, '-map', `0:${q.video}`, '-vf', filtroVideo(q), '-frames:v', 1, '-c:v', 'png', '-f', 'image2pipe', '-');
    await sharp(fundo).composite([{ input: await texto.quadro(t) }]).jpeg({ quality: 92 }).toFile(arq);
    console.log(arq);
  }
}

async function gravar(c, texto, tmp) {
  const t0 = Date.now(), base = resolve(PASTA, c.saida.replace(/\.mp4$/i, '')), lista = join(tmp, 'lista.txt');
  const partes = c.clipes.map((q, i) => { const arq = join(tmp, `c${i}.mov`); prepararClipe(q, arq); return arq; });
  writeFileSync(lista, partes.map(a => `file '${a.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`).join('\n'));
  const volume = filtroVolume(lista);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lista, '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'png', '-i', '-', '-filter_complex',
    `[1:v]scale=out_color_matrix=bt709:out_range=tv:${FINO},format=yuva444p[t];[0:v]format=yuv444p[f];[f][t]overlay=format=yuv444:eof_action=repeat,format=yuv420p,${BT709}[v];[0:a]${volume}atrim=end_sample=${c.total * HZ / FPS}[a]`,
    '-map', '[v]', '-map', '[a]', '-frames:v', c.total, '-r', FPS, '-c:v', 'libx264', '-profile:v', 'high', '-crf', 18, '-preset', 'slow',
    '-c:a', 'aac', '-b:a', '192k', '-ar', HZ, '-ac', 2, '-movflags', '+faststart', `${base}.mp4`].map(String), { stdio: ['pipe', 'inherit', 'inherit'] });
  const fim = new Promise((ok, erro) => { ff.on('error', erro); ff.on('close', k => (k ? erro(new Error(`ffmpeg saiu com ${k}`)) : ok())); });
  ff.stdin.on('error', () => {}); // se o ffmpeg cair, quem avisa é o "fim"
  const mandar = b => new Promise(ok => (ff.stdin.write(b) ? ok() : ff.stdin.once('drain', ok)));
  const escrever = async () => { for (let i = 0; i < c.total; i++) await mandar(await texto.quadro(i / FPS)); ff.stdin.end(); await fim; };
  await Promise.race([escrever(), fim.then(() => new Promise(() => {}))]); // a corrida só serve para parar se o ffmpeg cair no meio
  console.log(`${base}.mp4\n${c.dur.toFixed(2)} s, ${w}x${h}, ${c.clipes.length} clipe(s), ${volume ? `volume em ${VOLUME} LUFS` : 'sem som'}, pronto em ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}

const [config, ...so] = process.argv.slice(2);
if (!config) parar(['informe a configuração: node institucional.mjs <config.mjs|config.json> [segundos]']);
const c = await carregar(config), texto = await abrirTexto(c), tmp = mkdtempSync(join(tmpdir(), 'institucional-'));
try {
  await (so.length ? amostras(c, so.map(Number), texto) : gravar(c, texto, tmp));
} finally {
  await texto.fechar();
  rmSync(tmp, { recursive: true, force: true });
}
