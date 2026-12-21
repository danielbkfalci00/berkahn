// Motor dos mini vídeos do LinkedIn (horizontal, 1920x1080): várias cenas numa linha do tempo, MP4 mudo com legenda na tela.
// Reaproveita Chrome, fonte e tamanho de base.mjs. Rodar da raiz do repositório; precisa de ffmpeg no PATH.
// A página precisa expor window.seek(t, capa): t em segundos; capa = true desenha o quadro de capa.
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { CHROME, W, H } from './base.mjs';

const FPS = 30, ABRE = 0.8;

export async function exportarVideo(nome, html, duracao) {
  const base = resolve('Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos', nome);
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
  const base = resolve('Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos', nome);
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
