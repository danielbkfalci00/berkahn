// Maquetes do carrossel 32: um canto de casa com 1 m² de piso. A estrutura é sempre a mesma, o acabamento muda.
// node .../32-cena.mjs [teste] [nomes...]  Saída: graficos/fontes/maquetes/32-*.jpg
import sharp from 'sharp';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { renderizar } from './cena3d.mjs';

const V10 = 'Docs/banco-imagens/video-10-laje-seca/';
const SAIDA = 'Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos/fontes/maquetes';

// ---- texturas feitas em código ------------------------------------------------------------------
const sorteio = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

/** OSB: lascas de madeira prensadas em todas as direções. */
export function osb() {
  const r = sorteio(91), tons = ['#c79a5e', '#d8b078', '#b98a4e', '#e2c08c', '#a97a42', '#cfa468', '#dcb983'];
  const lascas = Array.from({ length: 5200 }, () => { const x = r() * 1024, y = r() * 1024, l = 26 + r() * 74, a = 9 + r() * 20; return `<rect x="${x - l / 2}" y="${y - a / 2}" width="${l}" height="${a}" fill="${tons[Math.floor(r() * 7)]}" opacity="${(0.45 + r() * 0.5).toFixed(2)}" stroke="#7d5a2c" stroke-opacity=".28" transform="rotate(${(r() * 180).toFixed(0)} ${x} ${y})"/>`; }).join('');
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="#b48a52"/>${lascas}</svg>`)).png().toBuffer();
}

const ruido = semente => {
  const r = sorteio(semente), G = 256, v = Float32Array.from({ length: G * G }, r), s = t => t * t * (3 - 2 * t);
  const n = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = s(x - xi), fy = s(y - yi), at = (a, b) => v[((b % G + G) % G) * G + ((a % G + G) % G)]; return (at(xi, yi) * (1 - fx) + at(xi + 1, yi) * fx) * (1 - fy) + (at(xi, yi + 1) * (1 - fx) + at(xi + 1, yi + 1) * fx) * fy; };
  return (x, y, o = 5) => { let a = 0, p = 0.5, f = 1; for (let i = 0; i < o; i++) { a += p * n(x * f, y * f); p *= 0.5; f *= 2.03; } return a; };
};

/** Mármore claro: veios longos na diagonal, uns largos e apagados, outros finos. */
export function marmore() {
  const L = 1024, f = ruido(17), g = ruido(53), px = Buffer.alloc(L * L * 3), an = 0.62;
  const crista = (n, p) => Math.pow(Math.max(0, 1 - Math.abs(2 * n - 1) * 1.9), p);
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const u = (x * Math.cos(an) + y * Math.sin(an)) / L, v = (-x * Math.sin(an) + y * Math.cos(an)) / L;
    const wx = (f(u * 3 + 7, v * 3 + 2) - 0.5) * 0.34, wy = (f(u * 3 + 31, v * 3 + 11) - 0.5) * 0.34;
    const largo = crista(g((u + wx) * 2.1 + 3, (v + wy) * 7.5 + 9, 4), 2.6) * 0.34, fino = crista(f((u + wx) * 3.4 + 40, (v + wy) * 12 + 5, 5), 11) * 0.62, fio = crista(g((u + wy) * 6 + 80, (v + wx) * 20 + 60, 4), 16) * 0.3;
    const e = Math.min(0.85, largo + fino + fio), nuvem = (g(u * 5, v * 5) - 0.5) * 14;
    [233, 228, 219].forEach((c, k) => { px[(y * L + x) * 3 + k] = Math.max(0, Math.min(255, (c + nuvem) * (1 - e) + [126, 116, 104][k] * e)); });
  }
  return sharp(px, { raw: { width: L, height: L, channels: 3 } }).png().toBuffer();
}

// ---- peças da maquete ---------------------------------------------------------------------------
const cx = (a, b, m, extra = {}) => ({ a, b, m, ...extra });
const ALT = 1.22, F = 0.015, G = 0.02, S = 0.09, O = 0.018, M = 0.007, C = 0.016; // altura do corte e espessuras (m)
const E = F + G + S + O + M + C, PASSO = 0.3333;

/** Parede numa direção só: comp ao longo, prof para fora. põe(c0,c1,p0,p1,z0,z1,m) desenha em coordenadas da parede. */
function parede(poe, { fecha, vao }) {
  const p0 = F + G, p1 = p0 + S, p2 = p1 + O, p3 = p2 + M;
  const trecho = (c0, c1, z0, z1) => {
    if (c1 - c0 < 0.01 || z1 - z0 < 0.01) return;
    if (fecha) poe(c0, c1, F, p0, z0, z1 - 0.004, 'gesso');
    poe(c0, c1, p1, p2, z0, z1 - 0.008, 'osb'); poe(c0, c1, p2, p3, z0, z1 - 0.004, 'membrana'); poe(c0, c1, p3, E, z0, z1, 'cimenticia');
  };
  // panos em volta do vão da janela
  if (vao) { trecho(0, vao.c0, 0, ALT); trecho(vao.c1, 1, 0, ALT); trecho(vao.c0, vao.c1, 0, vao.z0); } else trecho(0, 1, 0, ALT);
  const chapa = 0.004, aba = 0.052;
  poe(0, 1, p0, p1, 0, chapa, 'aco'); poe(0, 1, p0, p0 + chapa, 0, aba, 'aco'); poe(0, 1, p1 - chapa, p1, 0, aba, 'aco');
  const montante = (c, z1 = ALT, vira = 1) => { const q = (a, b) => (vira > 0 ? [c + a, c + b] : [c - b, c - a]);
    poe(...q(0, chapa), p0, p1, chapa, z1, 'aco'); poe(...q(0, aba), p0, p0 + chapa, chapa, z1, 'aco'); poe(...q(0, aba), p1 - chapa, p1, chapa, z1, 'aco');
    poe(...q(aba - chapa, aba), p0, p0 + 0.014, chapa, z1, 'aco'); poe(...q(aba - chapa, aba), p1 - 0.014, p1, chapa, z1, 'aco'); };
  const eixos = [0.001, PASSO, PASSO * 2, 0.956];
  eixos.forEach(c => { const dentro = vao && c > vao.c0 - 0.03 && c < vao.c1; if (!dentro) montante(c); else if (vao.z0 > 0.1) montante(c, vao.z0 - 0.02); });
  if (vao) { montante(vao.c0 - 0.045); montante(vao.c1 + 0.045, ALT, -1); if (vao.z0 > 0.1) poe(vao.c0, vao.c1, p0, p1, vao.z0 - 0.014, vao.z0, 'aco'); }
  // lã mineral nos vãos
  for (let i = 0; i < 3; i++) { const a = eixos[i] + 0.006, b = eixos[i + 1] - 0.002; const cortes = vao ? [[a, Math.min(b, vao.c0 - 0.05), ALT], [Math.max(a, vao.c1 + 0.05), b, ALT], [Math.max(a, vao.c0), Math.min(b, vao.c1), vao.z0 - 0.016]] : [[a, b, ALT]];
    cortes.forEach(([x, y, z]) => { if (y - x > 0.02 && z > 0.06) poe(x, y, p0 + 0.005, p1 - 0.005, 0.006, z - 0.022, 'la'); }); }
}

function canto(padrao) {
  const cs = [], r = sorteio(5);
  const fundo = (c0, c1, p0, p1, z0, z1, m, e) => cs.push(cx([c0, 1 + p0, z0], [c1, 1 + p1, z1], m, e));       // parede do fundo, ao longo de x
  const lado = (c0, c1, p0, p1, z0, z1, m, e) => cs.push(cx([-p0, 1 - c0, z0], [-p1, 1 - c1, z1], m, e));         // parede da esquerda, ao longo de y
  const nua = padrao === 'estrutura';
  const vao = { estrutura: { c0: 0.42, c1: 0.84, z0: 0.62 }, popular: { c0: 0.42, c1: 0.84, z0: 0.62 }, medio: { c0: 0.36, c1: 0.9, z0: 0.42 }, alto: { c0: 0.2, c1: 0.93, z0: 0.0 } }[padrao];
  parede(fundo, { fecha: !nua, vao }); parede(lado, { fecha: !nua });
  // quina entre as duas paredes
  [['osb', F + G + S, F + G + S + O, 0.008], ['membrana', F + G + S + O, F + G + S + O + M, 0.004], ['cimenticia', F + G + S + O + M, E, 0]].forEach(([m, , p1, d]) => cs.push(cx([-p1, 1, 0], [0, 1 + p1, ALT - d - 0.001], m)));
  // piso: vigas, painel e contrapiso seco
  const ZV = -0.2, ZP = -0.05;
  for (const y of [0.002, PASSO, PASSO * 2, 0.96]) { cs.push(cx([-E, y, ZV], [1, y + 0.005, ZP], 'aco'), cx([-E, y, ZV], [1, y + 0.045, ZV + 0.005], 'aco'), cx([-E, y, ZP - 0.005], [1, y + 0.045, ZP], 'aco'), cx([-E, y + 0.04, ZV], [1, y + 0.045, ZV + 0.016], 'aco'), cx([-E, y + 0.04, ZP - 0.016], [1, y + 0.045, ZP], 'aco')); }
  for (let i = 0; i < 3; i++) cs.push(cx([-E + 0.01, [0.012, PASSO + 0.012, PASSO * 2 + 0.012][i], ZV + 0.02], [0.985, [PASSO - 0.006, PASSO * 2 - 0.006, 0.952][i], ZP - 0.02], 'la'));
  cs.push(cx([-E, 1.006, ZV], [1, 1 + E, ZP], 'aco'));
  if (nua) { cs.push(cx([-E, 0.5, ZP], [1, 1 + E, ZP + 0.026], 'osb'), cx([-E, 0.5, ZP + 0.026], [1, 1 + E, 0], 'osb')); return cs; }
  cs.push(cx([-E, 0, ZP], [1, 1 + E, ZP + 0.026], 'osb'), cx([-E, 0, ZP + 0.026], [1, 1 + E, -0.012], 'cimenticia'));
  const placas = (n, junta, m, z = 0) => { const L = 1 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) cs.push(cx([i * L + junta / 2, j * L + junta / 2, -0.012], [(i + 1) * L - junta / 2, (j + 1) * L - junta / 2, z], m, { uv: r() })); };
  const tinta = (m, topo = ALT - 0.002) => { // pintura ou revestimento liso nas duas paredes, com o recorte da janela
    lado(0, 1, 0, F, 0, topo, m); fundo(0, vao.c0, 0, F, 0, topo, m); fundo(vao.c1, 1, 0, F, 0, topo, m); if (vao.z0 > 0) fundo(vao.c0, vao.c1, 0, F, 0, vao.z0, m);
  };
  const rodape = (alt, esp, m) => { cs.push(cx([0, 0, 0.001], [esp, 1, alt], m), cx([esp, 1 - esp, 0.001], [vao.z0 > 0 ? 1 : vao.c0, 1, alt], m)); };
  const janela = (esq, m, folhas, peitoril) => {
    const { c0, c1, z0 } = vao, p = 0.045, q = 0.095;
    const barra = (a, b, z, y) => cs.push(cx([a, 1 + p, z], [b, 1 + q, y], m));
    barra(c0, c1, z0, z0 + esq); barra(c0, c0 + esq, z0, ALT); barra(c1 - esq, c1, z0, ALT);
    for (let i = 1; i < folhas; i++) { const x = c0 + (c1 - c0) * i / folhas; barra(x - esq / 2, x + esq / 2, z0, ALT); }
    cs.push(cx([c0 + esq, 1 + p + 0.02, z0 + esq], [c1 - esq, 1 + p + 0.028, ALT - 0.01], 'vidro'));
    if (peitoril) cs.push(cx([c0 - 0.02, 1 - 0.018, z0 - 0.018], [c1 + 0.02, 1 + 0.17, z0], peitoril));
    else cs.push(cx([c0, 1 + 0.0, -0.011], [c1, 1 + 0.17, 0.001], 'marmore'));
    [[c0 - 0.001, c0 + 0.004], [c1 - 0.004, c1 + 0.001]].forEach(([a, b]) => cs.push(cx([a, 1, z0], [b, 1 + p, ALT - 0.003], 'tintaBranca')));
  };
  if (padrao === 'popular') { cs.push(cx([0, 0, -0.012], [1, 1, -0.003], 'rejunte')); placas(3, 0.006, 'ceramica'); tinta('tintaBranca'); rodape(0.07, 0.009, 'ceramica'); janela(0.034, 'aluminioBranco', 2, 'ceramica'); }
  if (padrao === 'medio') { cs.push(cx([0, 0, -0.012], [1, 1, -0.003], 'rejunteCinza')); placas(2, 0.003, 'porcelanato'); tinta('tintaAreia'); rodape(0.1, 0.012, 'tintaBranca'); janela(0.03, 'aluminioPreto', 2, 'porcelanato'); }
  if (padrao === 'alto') {
    placas(1, 0, 'marmore'); fundo(0, vao.c0, 0, F, 0, ALT - 0.002, 'marmoreParede'); fundo(vao.c1, 1, 0, F, 0, ALT - 0.002, 'marmoreParede'); lado(0, 1, 0, F, 0, ALT - 0.002, 'preto');
    for (let i = 0, y = 0.006; y < 0.985; i++, y += 0.052) cs.push(cx([0, y, 0.02], [0.032, y + 0.034, ALT], 'ripa', { gira: 1, uv: (i * 0.37) % 1 }));
    janela(0.02, 'aluminioPreto', 1, null);
  }
  return cs;
}

/** Comparação da casa de 300 m²: cada placa empilhada vale R$ 100 mil. */
function pilhas() {
  const cs = [], r = sorteio(23), e = 0.062;
  // as duas pilhas ficam à mesma distância da câmera, para a perspectiva não exagerar a diferença
  [[0, 0, 13.7631, 'porcelanato'], [0.79, 0.52, 18.87, 'marmore']].forEach(([x, y, n, m]) => {
    for (let i = 0; i < Math.ceil(n); i++) { const h = Math.min(1, n - i) * e, d = () => (r() - 0.5) * 0.012; const a = d(), b = d(); cs.push(cx([x + a, y + b, -0.2 + i * e + 0.003], [x + 0.56 + a, y + 0.56 + b, -0.2 + i * e + h], m, { uv: r() })); }
  });
  return cs;
}

/** Textura feita uma vez e guardada, porque leva mais tempo que o render. */
async function guardada(nome, faz) { const arq = `${SAIDA}/textura-${nome}.png`; if (!existsSync(arq)) { mkdirSync(SAIDA, { recursive: true }); writeFileSync(arq, await faz()); } return arq; }

const texturas = { aco: V10 + 't-aco-galvanizado.png', la: V10 + 't-la-mineral.png', gesso: V10 + 't-gesso.png', cimenticia: V10 + 't-placa-cimenticia.png', carvalho: V10 + 't-carvalho.png', osb: await guardada('osb', osb), marmore: await guardada('marmore', marmore) };
const materiais = {
  aco: { cor: [1.05, 1.08, 1.12], textura: 'aco', escala: 0.45, aspero: 0.3, reflexo: 0.22 },
  la: { cor: [1, 0.96, 0.82], textura: 'la', escala: 0.4, aspero: 1, reflexo: 0 },
  gesso: { cor: [0.96, 0.95, 0.93], textura: 'gesso', escala: 0.8, aspero: 0.9, reflexo: 0.02 },
  osb: { textura: 'osb', escala: 0.8, aspero: 0.8, reflexo: 0.03 },
  membrana: { cor: [0.03, 0.035, 0.04], aspero: 0.7 },
  cimenticia: { cor: [0.9, 0.9, 0.9], textura: 'cimenticia', escala: 0.9, aspero: 0.85, reflexo: 0.03 },
  tintaBranca: { cor: [0.86, 0.855, 0.84], aspero: 0.75, reflexo: 0.03 },
  tintaAreia: { cor: [0.7, 0.665, 0.61], aspero: 0.75, reflexo: 0.03 },
  rejunte: { cor: [0.26, 0.25, 0.235], aspero: 1, reflexo: 0 }, rejunteCinza: { cor: [0.22, 0.22, 0.22], aspero: 1, reflexo: 0 },
  ceramica: { cor: [0.83, 0.8, 0.74], aspero: 0.16, reflexo: 0.05, varia: 0.05 },
  porcelanato: { cor: [0.62, 0.61, 0.6], textura: 'cimenticia', escala: 0.7, aspero: 0.24, reflexo: 0.05, varia: 0.06 },
  marmore: { textura: 'marmore', escala: 1.15, aspero: 0.1, reflexo: 0.055, varia: 0.03 }, marmoreParede: { textura: 'marmore', escala: 0.95, aspero: 0.2, reflexo: 0.05 },
  ripa: { cor: [0.86, 0.8, 0.74], textura: 'carvalho', escala: 0.95, aspero: 0.45, reflexo: 0.04 },
  aluminioBranco: { cor: [0.85, 0.85, 0.84], aspero: 0.35, reflexo: 0.05 }, aluminioPreto: { cor: [0.018, 0.018, 0.02], aspero: 0.35, reflexo: 0.06 },
  vidro: { tipo: 'vidro', cor: [0.94, 0.97, 0.96], aspero: 0, reflexo: 0.05 },
  preto: { cor: [0.012, 0.012, 0.012], aspero: 0.6 },
};
const quente = k => [1, 0.8, 0.58].map(v => v * k), frio = k => [0.7, 0.84, 1].map(v => v * k), neutro = k => [1, 0.95, 0.88].map(v => v * k);
const luzes = [
  { p: [0.9, -3.9, 2.3], u: [-0.9, 1.35, 1.5].map(v => v * 0.9), v: [2.2, 1.45, 0].map(v => v * 0.9), e: neutro(6.2) },    // principal, na frente e à direita
  { p: [0.1, 3.4, 1.5], u: [1.5, 0, 0], v: [0, -0.5, 1.35], e: quente(70) },          // sol baixo entrando pela janela
  { p: [-2.4, -0.6, 2.0], u: [0.9, 0, 0.9], v: [0, 2.2, 0], e: frio(7) },              // contraluz fria, desenha o corte das paredes
  { p: [-1.6, -2.6, -0.2], u: [0, 0, 1.4], v: [1.6, -0.5, 0], e: neutro(2.6) },         // enche a frente, onde aparecem as camadas
];
export const camera = { olho: [3.05, -2.95, 2.0], alvo: [0.42, 0.5, 0.36], abre: 32.5, lente: 0.008, desvio: [0.02, -0.23] };

export const cameraPilhas = { ...camera, alvo: [0.67, 0.54, 0.34], olho: [3.35, -3.51, 1.75], abre: 28, desvio: [0, -0.26] };
/** Close do corte da parede, para o último slide. */
const cameraCorte = { olho: [0.82, -0.95, 1.86], alvo: [-0.04, 0.5, 1.17], abre: 23, lente: 0.016, desvio: [0.02, -0.12] };

if (process.argv[1].endsWith('32-cena.mjs')) {
const teste = process.argv.includes('teste'), so = process.argv.slice(2).filter(a => a !== 'teste');
const W = teste ? 540 : 1350, H = teste ? 675 : 1688, amostras = teste ? 90 : 900;
mkdirSync(SAIDA, { recursive: true });
const lotes = ['estrutura', 'popular', 'medio', 'alto', 'pilhas', 'corte'].filter(n => !so.length || so.includes(n)).map(n => ({
  arquivo: `${SAIDA}/32-${n}${teste ? '-teste' : ''}.jpg`, w: W, h: H, amostras, exposicao: 1.1, contraste: 1.05, teto: 3, ceu: [[0.05, 0.05, 0.055], [0.34, 0.33, 0.32]], fundo: [0, 0, 0], texturas, materiais, luzes,
  camera: n === 'corte' ? cameraCorte : n === 'pilhas' ? cameraPilhas : camera, caixas: n === 'pilhas' ? pilhas() : canto(n === 'corte' ? 'alto' : n),
}));
await renderizar(lotes);
}
