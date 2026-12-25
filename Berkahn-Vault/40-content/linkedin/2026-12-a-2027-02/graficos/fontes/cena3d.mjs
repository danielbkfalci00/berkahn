// Renderizador de maquetes: traça a luz de verdade (path tracing) na placa de vídeo, pelo Chrome. Rodar da raiz do repositório.
//   renderizar(cenas)     imagens paradas dos carrosséis
//   filmar(nome, {...})   sequência de quadros com a cena mudando. Só refaz o quadro que mudou.
//   misturar(nome, {...}) cena parada em que só a luz muda: cada grupo de luz é traçado uma vez e somado com pesos
//
// cena: { caixas: [{ a, b, m, gira?, uv?, rot?, pivo? }], cilindros: [{ a, b, r, eixo: 0|1|2, m, ... }], esferas: [{ c, r, m }], materiais, texturas: { nome: arquivo ou Buffer },
//         luzes: [{ p, u, v, e }], pontos: [{ c, r, e }], ceu: [[r,g,b] embaixo, [r,g,b] em cima], fundo: [r,g,b] que a câmera vê onde não há peça,
//         camera: { olho, alvo, abre, lente?, foco?, desvio? }, exposicao?, contraste?, teto?, saltos? }. Metros, z para cima.
// rot: [x, y, z] em graus, em torno do centro da peça ou de pivo. gira: 1 textura deitada, 2 em volta do cilindro, 3 face inteira, 4 célula uv de um atlas 4 x 4.
// anda: [x, y, z] que a textura acompanha quando a peça se move.
// vivas: { nome da textura: arquivo } troca a imagem da textura a cada quadro (fogo, fumaça).
// material: { cor, tipo: 'fosco' | 'metal' | 'vidro' | 'luz' | 'solido' | 'lampada' | 'chama', aspero, reflexo, textura?, escala?, varia?, brilha?, bisel?, relevo?, indice? }
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CHROME } from './base.mjs';
import { FILTRO, JUNTA, LARG, MISTURA, POR_MATERIAL, POR_PECA, PREPARA, REVELA, TRACADO, VERTICE } from './cena3d-sombreador.mjs';

const TIPO = { fosco: 0, metal: 1, vidro: 2, luz: 3, solido: 4, lampada: 5, chama: 6 };
export const QUADROS = 'Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos/fontes/maquetes/.quadros';

// ---- matemática pequena ---------------------------------------------------------------------------
const quat = ([x, y, z]) => { // giro em x, depois y, depois z
  const [a, b, c] = [x, y, z].map(g => g * Math.PI / 360), [cx, sx, cy, sy, cz, sz] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)];
  return [sx * cy * cz - cx * sy * sz, cx * sy * cz + sx * cy * sz, cx * cy * sz - sx * sy * cz, cx * cy * cz + sx * sy * sz];
};
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const rodar = (q, v) => { const u = q.slice(0, 3), t = cruz(u, v).map((c, i) => c + q[3] * v[i]), w = cruz(u, t); return v.map((c, i) => c + 2 * w[i]); };

/** Leva um ponto da cena para a página, em pixels, para escrever cota e rótulo no lugar certo. */
export function projetar({ olho, alvo, abre, desvio = [0, 0] }, p, w, h) {
  const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0), uni = a => a.map(v => v / Math.hypot(...a));
  const f = uni(sub(alvo, olho)), r = uni(cruz(f, [0, 0, 1])), u = cruz(r, f), d = sub(p, olho), z = dot(d, f), k = Math.tan(abre * Math.PI / 360);
  return [((dot(d, r) / z / k - desvio[0]) / (w / h) + 1) / 2 * w, (1 - (dot(d, u) / z / k - desvio[1])) / 2 * h];
}

// ---- cena para números ----------------------------------------------------------------------------
/** Árvore de volumes sem pilha: em pré-ordem, cada nó sabe para onde pular quando o raio não o toca. */
function arvore(prims) {
  const nos = [];
  const montar = ids => {
    const eu = nos.length, a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const i of ids) for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], prims[i].la[k]); b[k] = Math.max(b[k], prims[i].lb[k]); }
    nos.push({ a, b, prim: ids.length === 1 ? ids[0] : -1, pula: 0 });
    if (ids.length > 1) {
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
      for (const i of ids) for (let k = 0; k < 3; k++) { const c = prims[i].la[k] + prims[i].lb[k]; lo[k] = Math.min(lo[k], c); hi[k] = Math.max(hi[k], c); }
      const vao = hi.map((v, k) => v - lo[k]), eixo = vao.indexOf(Math.max(...vao));
      const ord = [...ids].sort((p, q) => prims[p].la[eixo] + prims[p].lb[eixo] - prims[q].la[eixo] - prims[q].lb[eixo]);
      montar(ord.slice(0, ord.length >> 1));
      montar(ord.slice(ord.length >> 1));
    }
    nos[eu].pula = nos.length;
  };
  montar(prims.map((_, i) => i));
  return nos;
}

const certo = q => ({ ...q, a: q.a.map((v, k) => Math.min(v, q.b[k])), b: q.b.map((v, k) => Math.max(v, q.a[k])) });
/** Limites da peça já girada, para a árvore. */
function situar(q) {
  if (!q.rot || q.rot.every(v => !v)) return { ...q, q: [0, 0, 0, 1], pivo: q.anda ?? [0, 0, 0], girada: 0, la: q.a, lb: q.b };
  const pivo = q.pivo ?? q.a.map((v, k) => (v + q.b[k]) / 2);
  const g = quat(q.rot), la = [1e9, 1e9, 1e9], lb = [-1e9, -1e9, -1e9];
  for (let i = 0; i < 8; i++) {
    const c = rodar(g, [0, 1, 2].map(k => ((i >> k) & 1 ? q.b[k] : q.a[k]) - pivo[k])).map((v, k) => v + pivo[k]);
    c.forEach((v, k) => { la[k] = Math.min(la[k], v); lb[k] = Math.max(lb[k], v); });
  }
  return { ...q, q: g, pivo, girada: 1, la, lb };
}

function numeros(cena) {
  const nomesT = Object.keys(cena.texturas ?? {}), nomesM = Object.keys(cena.materiais);
  const prims = [...cena.caixas.map(q => ({ ...certo(q), forma: 0 })), ...(cena.esferas ?? []).map(e => ({ ...e, forma: 1, a: e.c.map(v => v - e.r), b: e.c.map(v => v + e.r) })),
    ...(cena.cilindros ?? []).map(q => ({ ...certo(q), forma: 2 }))].map(situar);
  const mat = q => { const m = nomesM.indexOf(q.m); if (m < 0) throw new Error(`material sem definição: ${q.m}`); return m; };
  const passa = q => (['vidro', 'solido', 'lampada', 'chama'].includes(cena.materiais[q.m].tipo) ? 4 : 0), classe = q => (q.forma === 1 ? 1 : q.girada || q.forma === 2 ? 2 : 0);
  const ms = prims.map(mat), nos = arvore(prims), enche = (v, passo) => { const f = LARG * passo, r = v.length % f; return r ? v.concat(new Array(f - r).fill(0)) : v; };
  return {
    n: nos.length, nPecas: prims.length,
    nos: enche(nos.flatMap(n => [...n.a, n.prim < 0 ? -1 : n.prim * 8 + passa(prims[n.prim]) + classe(prims[n.prim]), ...n.b, n.pula]), 8),
    prims: enche(prims.flatMap((q, i) => [...q.a, ms[i], ...q.b, q.forma, q.eixo ?? 2, q.r ?? 0, q.gira ?? 0, q.uv ?? (i * 0.6180339) % 1, ...q.q, ...q.pivo, q.girada]), POR_PECA * 4),
    mats: nomesM.flatMap(n => {
      const m = cena.materiais[n];
      return [...(m.cor ?? [1, 1, 1]), TIPO[m.tipo ?? 'fosco'], m.aspero ?? 0.6, m.tipo === 'solido' ? m.indice ?? 1.33 : m.reflexo ?? 0.04, m.textura ? nomesT.indexOf(m.textura) : -1, m.escala ?? 1, ...(m.brilha ?? [0, 0, 0]), m.varia ?? 0, m.bisel ?? 0, m.relevo ?? 0, 0, 0];
    }),
  };
}

// ---- roda dentro do Chrome ------------------------------------------------------------------------
/** Prepara a placa de vídeo uma vez só: compilar o traçado demora mais do que desenhar um quadro. */
async function iniciar({ w, h, lado, texturas, fontes }) {
  const tela = document.createElement('canvas');
  tela.width = w; tela.height = h;
  const g = tela.getContext('webgl2', { preserveDrawingBuffer: true, powerPreference: 'high-performance', antialias: false });
  if (!g || !g.getExtension('EXT_color_buffer_float')) throw new Error('sem WebGL2 com textura flutuante');
  g.getExtension('OES_texture_float_linear');
  const prog = fs => {
    const p = g.createProgram();
    for (const [t, s] of [[g.VERTEX_SHADER, fontes.VERTICE], [g.FRAGMENT_SHADER, fs]]) {
      const sh = g.createShader(t); g.shaderSource(sh, s); g.compileShader(sh);
      if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(sh));
      g.attachShader(p, sh);
    }
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p));
    const loc = {};
    return { p, u: n => (n in loc ? loc[n] : (loc[n] = g.getUniformLocation(p, n))) };
  };
  const perto = tipo => { for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(tipo, k, g.NEAREST); };
  const alvo = (n, formato = g.RGBA32F) => {
    const f = g.createFramebuffer(), t = Array.from({ length: n }, () => { const x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); g.texStorage2D(g.TEXTURE_2D, 1, formato, w, h); perto(g.TEXTURE_2D); return x; });
    g.bindFramebuffer(g.FRAMEBUFFER, f);
    t.forEach((x, i) => g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0 + i, g.TEXTURE_2D, x, 0));
    g.drawBuffers(t.map((_, i) => g.COLOR_ATTACHMENT0 + i));
    return { f, t };
  };
  const [P, PR, FI, JU, MI, RE] = ['TRACADO', 'PREPARA', 'FILTRO', 'JUNTA', 'MISTURA', 'REVELA'].map(n => prog(fontes[n]));
  const soma = [alvo(3), alvo(3)], luz = [alvo(1), alvo(1)], pronta = alvo(1);
  const tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D_ARRAY, tex);
  g.texStorage3D(g.TEXTURE_2D_ARRAY, 1, g.SRGB8_ALPHA8, lado, lado, Math.max(1, texturas.length));
  const cv = document.createElement('canvas'); cv.width = cv.height = lado;
  const pintar = async (i, src) => { const im = new Image(); im.src = src; await im.decode(); cv.getContext('2d').drawImage(im, 0, 0, lado, lado); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D_ARRAY, tex); g.texSubImage3D(g.TEXTURE_2D_ARRAY, 0, 0, 0, i, lado, lado, 1, g.RGBA, g.UNSIGNED_BYTE, cv); };
  for (const [i, src] of texturas.entries()) await pintar(i, src);
  for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D_ARRAY, k, g.LINEAR);
  for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D_ARRAY, k, g.MIRRORED_REPEAT);

  const dado = {}, larguras = { uNos: fontes.LARG * 2, uPrim: fontes.LARG * fontes.POR_PECA, uMat: fontes.POR_MATERIAL };
  const carregar = (nome, b64) => {
    const v = new Float32Array(Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer), tw = larguras[nome], th = v.length / 4 / tw;
    if (dado[nome]?.th !== th) {
      if (dado[nome]) g.deleteTexture(dado[nome].t);
      dado[nome] = { t: g.createTexture(), th };
      g.bindTexture(g.TEXTURE_2D, dado[nome].t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, tw, th, 0, g.RGBA, g.FLOAT, v); perto(g.TEXTURE_2D);
    } else { g.bindTexture(g.TEXTURE_2D, dado[nome].t); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, tw, th, g.RGBA, g.FLOAT, v); }
  };
  const liga = (pr, un, nome, t, tipo = g.TEXTURE_2D) => { g.activeTexture(g.TEXTURE0 + un); g.bindTexture(tipo, t); g.uniform1i(pr.u(nome), un); };
  const cheia = para => { g.bindFramebuffer(g.FRAMEBUFFER, para); g.drawArrays(g.TRIANGLES, 0, 3); };
  const espera = () => { g.bindFramebuffer(g.FRAMEBUFFER, null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); return new Promise(r => setTimeout(r)); };

  let vez = 0;
  const limpar = () => { for (const a of soma) { g.bindFramebuffer(g.FRAMEBUFFER, a.f); for (let i = 0; i < 3; i++) g.clearBufferfv(g.COLOR, i, [0, 0, 0, 0]); } vez = 0; };
  /** Acumula amostras da cena no quadro atual. */
  const tracar = async c => {
    for (const [i, src] of c.vivas) await pintar(i, src);
    g.activeTexture(g.TEXTURE0);
    carregar('uNos', c.nos); carregar('uPrim', c.prims); carregar('uMat', c.mats);
    g.useProgram(P.p); g.viewport(0, 0, w, h);
    liga(P, 3, 'uNos', dado.uNos.t); liga(P, 4, 'uPrim', dado.uPrim.t); liga(P, 5, 'uMat', dado.uMat.t); liga(P, 6, 'uTex', tex, g.TEXTURE_2D_ARRAY);
    const L = c.luzes, Q = c.pontos, cam = c.camera;
    g.uniform1i(P.u('uN'), c.n); g.uniform1i(P.u('uNL'), L.length); g.uniform1i(P.u('uNP'), Q.length); g.uniform1i(P.u('uSaltos'), c.saltos); g.uniform2f(P.u('uRes'), w, h);
    g.uniform3fv(P.u('uOlho'), cam.olho); g.uniform3fv(P.u('uAlvo'), cam.alvo); g.uniform1f(P.u('uAbre'), Math.tan(cam.abre * Math.PI / 360)); g.uniform1f(P.u('uLente'), cam.lente ?? 0);
    g.uniform1f(P.u('uFoco'), cam.foco ?? Math.hypot(...cam.olho.map((v, i) => v - cam.alvo[i]))); g.uniform2fv(P.u('uDesvio'), cam.desvio ?? [0, 0]); g.uniform1f(P.u('uTeto'), c.teto);
    g.uniform3fv(P.u('uCeuA'), c.ceu[0]); g.uniform3fv(P.u('uCeuB'), c.ceu[1]); g.uniform3fv(P.u('uFundo'), c.fundo);
    if (L.length) for (const [n, k] of [['uLP', 'p'], ['uLU', 'u'], ['uLV', 'v'], ['uLE', 'e']]) g.uniform3fv(P.u(n), L.flatMap(l => l[k]));
    if (Q.length) { g.uniform4fv(P.u('uPC'), Q.flatMap(q => [...q.c, q.r])); g.uniform3fv(P.u('uPE'), Q.flatMap(q => q.e)); }
    if (c.faixas > 1) g.enable(g.SCISSOR_TEST);
    for (let q = 0; q < c.amostras; q++) {
      const de = soma[vez % 2], para = soma[1 - vez % 2];
      liga(P, 0, 'uSoma', de.t[0]); liga(P, 1, 'uSomaA', de.t[1]); liga(P, 2, 'uSomaN', de.t[2]);
      g.uniform1i(P.u('uQuadro'), c.semente + vez + 1); g.bindFramebuffer(g.FRAMEBUFFER, para.f);
      for (let f = 0; f < c.faixas; f++) {
        if (c.faixas > 1) { const y0 = Math.floor(h * f / c.faixas), y1 = Math.floor(h * (f + 1) / c.faixas); g.scissor(0, y0, w, y1 - y0); }
        g.drawArrays(g.TRIANGLES, 0, 3); g.flush();
      }
      vez++;
      if (q % 6 === 5) await espera();
    }
    g.disable(g.SCISSOR_TEST);
  };
  /** Filtro de ruído sobre o acumulado. Deixa a imagem, ainda em luz linear, em pronta. */
  const limpo = (passos, forca) => {
    const s = soma[vez % 2];
    g.useProgram(PR.p); liga(PR, 0, 'uSoma', s.t[0]); liga(PR, 1, 'uSomaA', s.t[1]); cheia(luz[0].f);
    let i = 0;
    if (passos) { g.useProgram(FI.p); liga(FI, 1, 'uSomaN', s.t[2]); liga(FI, 2, 'uSoma', s.t[0]); g.uniform1f(FI.u('uForca'), forca); }
    for (; i < passos; i++) { liga(FI, 0, 'uLuz', luz[i % 2].t[0]); g.uniform1i(FI.u('uPasso'), 1 << i); cheia(luz[1 - i % 2].f); }
    g.useProgram(JU.p); liga(JU, 0, 'uLuz', luz[i % 2].t[0]); liga(JU, 1, 'uSomaA', s.t[1]); liga(JU, 2, 'uSoma', s.t[0]); cheia(pronta.f);
    return pronta.t[0];
  };
  const revelar = (t, { exposicao, contraste, tempo, tipo, qualidade }) => {
    g.useProgram(RE.p); g.viewport(0, 0, w, h); liga(RE, 0, 'uAntes', t);
    g.uniform1f(RE.u('uExp'), exposicao); g.uniform1f(RE.u('uContraste'), contraste); g.uniform1f(RE.u('uTempo'), tempo); cheia(null);
    return tela.toDataURL(tipo, qualidade).split(',')[1];
  };

  let grupos = null, mistura = null;
  window.motor = {
    async quadro(partes, o) {
      const t0 = performance.now(); limpar();
      for (const c of partes) await tracar(c);
      return { im: revelar(limpo(o.filtro, o.forca), o), seg: (performance.now() - t0) / 1000 };
    },
    async grupo(i, total, c, o) {
      if (!grupos) { grupos = g.createTexture(); g.bindTexture(g.TEXTURE_2D_ARRAY, grupos); g.texStorage3D(g.TEXTURE_2D_ARRAY, 1, g.RGBA32F, w, h, total); perto(g.TEXTURE_2D_ARRAY); mistura = alvo(1); }
      limpar(); await tracar(c); limpo(o.filtro, o.forca);
      g.bindFramebuffer(g.READ_FRAMEBUFFER, pronta.f); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D_ARRAY, grupos); g.copyTexSubImage3D(g.TEXTURE_2D_ARRAY, 0, 0, 0, i, 0, 0, w, h);
      await espera();
    },
    async soma(pesos, o) {
      g.useProgram(MI.p); g.viewport(0, 0, w, h); liga(MI, 0, 'uGrupos', grupos, g.TEXTURE_2D_ARRAY); g.uniform1i(MI.u('uNG'), pesos.length); g.uniform3fv(MI.u('uPeso'), pesos.flat()); cheia(mistura.f);
      return revelar(mistura.t[0], o);
    },
  };
}

// ---- lado do Node ---------------------------------------------------------------------------------
const base64 = v => Buffer.from(new Float32Array(v).buffer).toString('base64');
const lerTextura = async (t, lado) => `data:image/jpeg;base64,${(await sharp(typeof t === 'string' ? readFileSync(t) : t).resize(lado, lado, { fit: 'fill' }).removeAlpha().jpeg({ quality: 94 }).toBuffer()).toString('base64')}`;

async function abrir({ w, h, lado = 1024, texturas = {} }) {
  const nav = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 3600000, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'] });
  const p = await nav.newPage(), fontes = { VERTICE, TRACADO, PREPARA, FILTRO, JUNTA, MISTURA, REVELA, LARG, POR_PECA, POR_MATERIAL };
  await p.evaluate(iniciar, { w, h, lado, fontes, texturas: await Promise.all(Object.values(texturas).map(t => lerTextura(t, lado))) });
  return { nav, p };
}

const PRETO = [0, 0, 0];
function pacote(cena, { amostras, faixas = 1, semente = 0, saltos }) {
  const v = numeros(cena), ceu = cena.ceu ?? [PRETO, PRETO];
  const nomes = Object.keys(cena.texturas ?? {}), vivas = Object.entries(cena.vivas ?? {}).map(([n, arq]) => [nomes.indexOf(n), `data:image/jpeg;base64,${readFileSync(arq).toString('base64')}`]);
  return { vivas, nPecas: v.nPecas, n: v.n, nos: base64(v.nos), prims: base64(v.prims), mats: base64(v.mats), luzes: cena.luzes ?? [], pontos: cena.pontos ?? [], ceu, fundo: cena.fundo ?? ceu[0], camera: cena.camera, teto: cena.teto ?? 12, saltos: cena.saltos ?? saltos, amostras, faixas, semente };
}
const saida = (cena, tempo = 0) => ({ exposicao: cena.exposicao ?? 1, contraste: cena.contraste ?? 1, tempo });
const minutos = t0 => `${((Date.now() - t0) / 60000).toFixed(1)} min`;
const nomeQuadro = i => `${String(i).padStart(4, '0')}.jpg`;
const conta = n => Array.from({ length: n }, (_, i) => i);

/** Imagens paradas. Cada cena traz arquivo, w, h, amostras e, se quiser, filtro (0 desliga). */
export async function renderizar(cenas) {
  for (const { arquivo, w, h, amostras, lado, filtro = 0, forca = 3, ...cena } of cenas) {
    const { nav, p } = await abrir({ w, h, lado, texturas: cena.texturas });
    try {
      const c = pacote(cena, { amostras, faixas: 4, saltos: 9 });
      const r = await p.evaluate((c, o) => window.motor.quadro([c], o), c, { ...saida(cena), filtro, forca, tipo: 'image/png' });
      await sharp(Buffer.from(r.im, 'base64')).jpeg({ quality: 93, chromaSubsampling: '4:4:4' }).toFile(arquivo);
      console.log(arquivo.split(/[\\/]/).pop(), c.nPecas, 'peças,', amostras, 'amostras,', r.seg.toFixed(0) + ' s');
    } finally {
      await nav.close();
    }
  }
}

/**
 * Sequência em que as peças se movem. cena(i) devolve a cena do quadro i, que pode ser fracionário quando sub > 1 (borrão de movimento).
 * so: lista de quadros, para testar sem fazer o resto. Os quadros ficam em maquetes/.quadros/<nome>/ e só são refeitos se a cena mudar.
 */
export async function filmar(nome, { w, h, quadros, cena, amostras = 72, filtro = 5, forca = 3, sub = 1, obturador = 0.5, saltos = 6, faixas = 1, lado, so }) {
  const pasta = join(QUADROS, nome), arqIndice = join(pasta, 'indice.json');
  mkdirSync(pasta, { recursive: true });
  const indice = existsSync(arqIndice) ? JSON.parse(readFileSync(arqIndice, 'utf8')) : {}, marca = [TRACADO, FILTRO, REVELA, w, h, amostras, filtro, forca, saltos, sub];
  const partes = i => (sub > 1 ? conta(sub).map(s => cena(i + (s / sub - 0.5) * obturador)) : [cena(i)]);
  const assinar = c => createHash('sha1').update(JSON.stringify([marca, c.map(({ texturas, ...r }) => [r, Object.values(r.vivas ?? {}).map(a => statSync(a).mtimeMs), Object.values(texturas ?? {}).map(t => (typeof t === 'string' ? t : t.length))])], (_, v) => (typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : v))).digest('hex');
  const falta = (so ?? conta(quadros)).map(i => { const c = partes(i); return { i, c, hash: assinar(c) }; }).filter(q => indice[q.i] !== q.hash || !existsSync(join(pasta, nomeQuadro(q.i))));
  const arquivo = i => join(pasta, nomeQuadro(i)), igual = new Map(Object.entries(indice).filter(([i]) => existsSync(arquivo(i)) && !falta.some(q => q.i === +i)).map(([i, h]) => [h, +i]));
  const pendentes = falta.filter(q => { // cena parada: o mesmo quadro serve de novo
    if (igual.has(q.hash)) { copyFileSync(arquivo(igual.get(q.hash)), arquivo(q.i)); indice[q.i] = q.hash; return false; }
    return true;
  });
  if (!pendentes.length) { writeFileSync(arqIndice, JSON.stringify(indice)); console.log(nome, 'sem quadro novo'); return pasta; }
  const t0 = Date.now(), { nav, p } = await abrir({ w, h, lado, texturas: pendentes[0].c[0].texturas });
  try {
    for (const [k, q] of pendentes.entries()) {
      if (igual.has(q.hash)) { copyFileSync(arquivo(igual.get(q.hash)), arquivo(q.i)); indice[q.i] = q.hash; continue; }
      const cs = q.c.map(c => pacote(c, { amostras: Math.ceil(amostras / sub), faixas, saltos, semente: q.i * 977 }));
      const r = await p.evaluate((cs, o) => window.motor.quadro(cs, o), cs, { ...saida(q.c[0], q.i), filtro, forca, tipo: 'image/jpeg', qualidade: 0.96 });
      writeFileSync(arquivo(q.i), Buffer.from(r.im, 'base64'));
      indice[q.i] = q.hash; igual.set(q.hash, q.i);
      if (k === 0 || k % 30 === 29 || k === pendentes.length - 1) { writeFileSync(arqIndice, JSON.stringify(indice)); console.log(nome, `${k + 1}/${pendentes.length}`, cs[0].nPecas, 'peças,', r.seg.toFixed(1), 's por quadro,', minutos(t0)); }
    }
  } finally {
    writeFileSync(arqIndice, JSON.stringify(indice));
    await nav.close();
  }
  return pasta;
}

/**
 * Cena parada em que só a luz muda. grupos: { nome: { luzes, pontos, ceu, fundo, caixas?, esferas? } }, somados à cena. pesos(i) devolve { nome: número ou [r,g,b] }.
 */
export async function misturar(nome, { w, h, quadros, cena, grupos, pesos, amostras = 500, filtro = 5, forca = 2.2, saltos = 7, faixas = 2, lado, so }) {
  const pasta = join(QUADROS, nome), nomes = Object.keys(grupos), t0 = Date.now(), peso = v => (Array.isArray(v) ? v : [v ?? 0, v ?? 0, v ?? 0]);
  mkdirSync(pasta, { recursive: true });
  const { nav, p } = await abrir({ w, h, lado, texturas: cena.texturas });
  try {
    for (const [i, n] of nomes.entries()) {
      const { amostras: suas, caixas = [], esferas = [], cilindros = [], ...luz } = grupos[n];
      const c = { ...cena, ceu: [PRETO, PRETO], fundo: PRETO, luzes: [], pontos: [], ...luz, caixas: [...cena.caixas, ...caixas], esferas: [...(cena.esferas ?? []), ...esferas], cilindros: [...(cena.cilindros ?? []), ...cilindros] };
      await p.evaluate((i, t, c, o) => window.motor.grupo(i, t, c, o), i, nomes.length, pacote(c, { amostras: suas ?? amostras, faixas, saltos }), { filtro, forca });
    }
    console.log(nome, nomes.length, 'grupos de luz,', minutos(t0));
    for (const i of so ?? conta(quadros)) {
      const v = pesos(i), im = await p.evaluate((v, o) => window.motor.soma(v, o), nomes.map(n => peso(v[n])), { ...saida(cena, i), tipo: 'image/jpeg', qualidade: 0.96 });
      writeFileSync(join(pasta, nomeQuadro(i)), Buffer.from(im, 'base64'));
    }
    console.log(nome, 'quadros prontos,', minutos(t0));
  } finally {
    await nav.close();
  }
  return pasta;
}
