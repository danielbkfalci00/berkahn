// Maquete do carrossel I10: a mesma casa em três níveis de projeto, sempre da mesma câmera.
//   volume  = anteprojeto de arquitetura      estrutura = preliminares de arquitetura, estrutura e instalações
//   pronta  = executivos compatibilizados     troca     = o mesmo projeto com outro acabamento, mudado no papel
// Casa ilustrativa, não é projeto da Berkahn. node .../I10-cena.mjs [teste] [nomes...]
import { mkdirSync } from 'node:fs';
import { renderizar } from './cena3d.mjs';

const V10 = 'Docs/banco-imagens/video-10-laje-seca/', SAIDA = 'Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos/fontes/maquetes';
const cx = (a, b, m, extra = {}) => ({ a, b, m, ...extra });
const sorteio = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

// Volumes em metros: x para a direita, y para o fundo, z para cima.
const GAR = { x: [1, 7], y: [1.2, 9], z: [0.2, 3.2] }, SALA = { x: [7.6, 20], y: [2.4, 9], z: [0.2, 3.2] }, CIMA = { x: [4, 19], y: [-0.2, 7.2], z: [3.55, 6.5] };
const EMPENA = { x: [7, 7.6], y: [-0.9, 9.4], z: [0, 7.3] };
const caixaDe = (v, m, d = 0) => cx([v.x[0] + d, v.y[0] + d, v.z[0]], [v.x[1] - d, v.y[1] - d, v.z[1]], m);

const terreno = m => [cx([-3.2, -7.9, -0.55], [24.4, 12.6, 0], m)];
const lajes = m => [cx([0.8, 0.9, 0], [20.3, 9.2, 0.2], m), cx([3.6, -0.6, 3.2], [20.6, 9.2, 3.52], m), cx([0.8, 0.8, 3.2], [7, 9.2, 3.52], m), cx([3.6, -0.6, 6.5], [19.4, 7.6, 6.86], m)];

function volume() {
  return [...terreno('papel'), ...lajes('papel'), caixaDe(GAR, 'papel'), caixaDe(SALA, 'papel'), caixaDe(CIMA, 'papel'), caixaDe(EMPENA, 'papel'),
    cx([7.6, -2.8, 0], [20.6, 0.9, 0.2], 'papel')];
}

// Vãos em cada fachada: [início, fim, base, topo] ao longo da parede
const VAOS = {
  salaFrente: [[8.1, 19.6, 0.2, 2.9]], salaDir: [[3, 7.4, 0.2, 2.9]], cimaFrente: [[9.2, 12.4, 4.0, 6.1], [13.6, 17.8, 3.6, 6.1]], cimaDir: [[1.2, 3.6, 3.6, 6.1]], cimaEsq: [], garFrente: [[1.7, 6.5, 0.2, 2.75]],
};

/** Esqueleto de um volume: guias, montantes a cada 60 cm, vergas nos vãos e vigas de cobertura. */
function esqueleto(v, vaos, e = 0.1) {
  const cs = [], lados = [
    { n: 'frente', ao: 'x', em: v.y[0] }, { n: 'fundo', ao: 'x', em: v.y[1] - e }, { n: 'esq', ao: 'y', em: v.x[0] }, { n: 'dir', ao: 'y', em: v.x[1] - e }];
  for (const l of lados) {
    const [i, f] = l.ao === 'x' ? v.x : v.y, abre = vaos[l.n] ?? [];
    const poe = (a, b, z0, z1, m = 'aco') => cs.push(l.ao === 'x' ? cx([a, l.em, z0], [b, l.em + e, z1], m) : cx([l.em, a, z0], [l.em + e, b, z1], m));
    poe(i, f, v.z[0], v.z[0] + 0.07); poe(i, f, v.z[1] - 0.07, v.z[1]);
    for (let c = i; c < f - 0.02; c += 0.6) {
      const vao = abre.find(([a, b]) => c > a - 0.05 && c < b + 0.02);
      if (!vao) poe(c, c + 0.055, v.z[0], v.z[1]);
      else { if (vao[2] > v.z[0] + 0.1) poe(c, c + 0.055, v.z[0], vao[2]); if (vao[3] < v.z[1] - 0.1) poe(c, c + 0.055, vao[3] + 0.2, v.z[1]); }
    }
    poe(f - 0.06, f, v.z[0], v.z[1]);
    for (const [a, b, z0, z1] of abre) { poe(a - 0.12, a, v.z[0], v.z[1]); poe(b, b + 0.12, v.z[0], v.z[1]); poe(a, b, z1, z1 + 0.22); if (z0 > v.z[0] + 0.1) poe(a, b, z0 - 0.07, z0); }
  }
  return cs;
}
const vigas = (x, y, z, h, passo = 0.6) => { const cs = [cx([x[0], y[0], z], [x[1], y[0] + 0.07, z + h], 'aco'), cx([x[0], y[1] - 0.07, z], [x[1], y[1], z + h], 'aco')]; for (let c = x[0]; c <= x[1]; c += passo) cs.push(cx([c, y[0], z], [c + 0.055, y[1], z + h], 'aco')); return cs; };

function estrutura() {
  const cs = [...terreno('papel'), lajes('concreto')[0], cx([7.6, -2.8, 0], [20.6, 0.9, 0.2], 'papel'),
    ...esqueleto(GAR, { frente: VAOS.garFrente }), ...esqueleto(SALA, { frente: VAOS.salaFrente, dir: VAOS.salaDir }), ...esqueleto(CIMA, { frente: VAOS.cimaFrente, dir: VAOS.cimaDir }),
    ...esqueleto({ x: EMPENA.x, y: EMPENA.y, z: [0, 7.2] }, {}), ...vigas([3.6, 20.6], [-0.6, 9.2], 3.22, 0.3), ...vigas([0.8, 7], [0.8, 9.2], 3.22, 0.3), ...vigas([3.6, 19.4], [-0.6, 7.6], 6.52, 0.32)];
  // divisórias internas
  const div = (ao, em, i, f, z0, z1) => { for (let c = i; c <= f; c += 0.6) cs.push(ao === 'x' ? cx([c, em, z0], [c + 0.055, em + 0.08, z1], 'aco') : cx([em, c, z0], [em + 0.08, c + 0.055, z1], 'aco')); [z0, z1 - 0.06].forEach(z => cs.push(ao === 'x' ? cx([i, em, z], [f, em + 0.08, z + 0.06], 'aco') : cx([em, i, z], [em + 0.08, f, z + 0.06], 'aco'))); };
  div('x', 6.2, 7.6, 14, 0.2, 3.2); div('y', 14, 6.2, 9, 0.2, 3.2); div('x', 3.7, 7.6, 19, 3.55, 6.5); div('y', 12.9, -0.2, 3.7, 3.55, 6.5); div('y', 9, 3.7, 7.2, 3.55, 6.5);
  // instalações: elétrica em amarelo, água em azul, esgoto em marrom, duto de ar
  const t = 0.075, fio = (p, m) => { for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; cs.push(cx(a.map((v, k) => Math.min(v, b[k]) - t / 2), a.map((v, k) => Math.max(v, b[k]) + t / 2), m)); } };
  fio([[7.9, 2.62, 0.4], [7.9, 2.62, 3.0], [19.7, 2.62, 3.0], [19.7, 2.62, 1.2]], 'eletrica'); fio([[19.75, 3.0, 3.0], [19.75, 8.6, 3.0]], 'eletrica'); fio([[12.95, -0.02, 6.35], [12.95, 3.6, 6.35]], 'eletrica');
  fio([[4.2, 0.02, 3.8], [4.2, 0.02, 6.3], [18.8, 0.02, 6.3], [18.8, 0.02, 4.6]], 'eletrica'); fio([[13.0, 0.02, 6.3], [13.0, 0.02, 3.9]], 'eletrica'); fio([[1.3, 1.36, 0.5], [1.3, 1.36, 3.0], [6.8, 1.36, 3.0]], 'eletrica');
  fio([[18.86, 0.6, 6.2], [18.86, 6.8, 6.2]], 'eletrica'); fio([[18.86, 4.4, 6.2], [18.86, 4.4, 3.7]], 'eletrica');
  fio([[8.4, 0.0, 3.75], [8.4, 0.0, 5.2]], 'agua'); fio([[8.7, 0.0, 3.75], [8.7, 0.0, 5.2]], 'agua'); fio([[5.2, -0.4, 3.3], [12, -0.4, 3.3]], 'agua'); fio([[19.8, 7.9, 0.3], [19.8, 7.9, 3.1]], 'agua');
  fio([[6.2, 0.05, 3.7], [6.2, 0.05, 6.4]], 'esgoto'); fio([[19.78, 7.6, 0.2], [19.78, 7.6, 3.1]], 'esgoto'); fio([[6.4, 1.32, 0.3], [6.4, 1.32, 3.1]], 'esgoto');
  cs.push(cx([8.4, 4.6, 6.0], [18.4, 5.15, 6.38], 'duto'), cx([14.6, 1.2, 6.05], [15, 4.6, 6.35], 'duto'), cx([9, 4.2, 2.72], [19, 4.75, 3.08], 'duto'));
  return cs;
}

function arvore(x, y, h, r, s) {
  const cs = [], es = [], q = sorteio(s);
  cs.push(cx([x - 0.09, y - 0.09, 0], [x + 0.09, y + 0.09, h], 'tronco'));
  for (let i = 0; i < 230; i++) { const a = q() * 6.283, b = Math.acos(1 - 1.75 * q()), d = r * (0.5 + 0.52 * Math.sqrt(q())); es.push({ c: [x + Math.cos(a) * Math.sin(b) * d, y + Math.sin(a) * Math.sin(b) * d, h + r * 0.35 + Math.cos(b) * d * 0.8], r: r * (0.085 + q() * 0.095), m: q() > 0.5 ? 'folha' : 'folhaClara' }); }
  es.push({ c: [x, y, h + r * 0.32], r: r * 0.66, m: 'folha' });
  return { cs, es };
}

function pronta(troca = false) {
  const cs = [cx([-3.2, -7.9, -0.55], [24.4, 12.6, -0.03], 'papel'), cx([-3.2, -7.9, -0.03], [24.4, 12.6, 0], 'grama'), ...lajes('laje')], es = [];
  const parede = (ao, em, esp, i, f, z0, z1, vaos, m, gira) => { // parede com vãos recortados
    const poe = (a, b, c, d) => { if (b - a > 0.01 && d - c > 0.01) cs.push(ao === 'x' ? cx([a, em, c], [b, em + esp, d], m, { gira }) : cx([em, a, c], [em + esp, b, d], m, { gira })); };
    let c = i;
    for (const [a, b, u, v] of [...vaos].sort((p, q) => p[0] - q[0])) { poe(c, a, z0, z1); poe(a, b, z0, u); poe(a, b, v, z1); c = b; }
    poe(c, f, z0, z1);
  };
  const vidraca = (ao, em, i, f, z0, z1, folhas) => {
    const p = 0.06, poe = (a, b, c, d, m, e = p, o = 0) => cs.push(ao === 'x' ? cx([a, em + o, c], [b, em + o + e, d], m) : cx([em + o, a, c], [em + o + e, b, d], m));
    poe(i, f, z0, z0 + p, 'aluminio'); poe(i, f, z1 - p, z1, 'aluminio');
    for (let k = 0; k <= folhas; k++) { const c = i + (f - i) * k / folhas; poe(Math.max(i, c - p / 2), Math.min(f, c + p / 2), z0, z1, 'aluminio'); }
    poe(i + p, f - p, z0 + p, z1 - p, 'vidro', 0.02, 0.02);
  };
  const dentro = (v, m = 'gesso') => { parede('x', v.y[1] - 0.16, 0.16, v.x[0], v.x[1], v.z[0], v.z[1], [], m); };
  // garagem
  parede('x', GAR.y[0], 0.16, ...GAR.x, ...GAR.z, VAOS.garFrente, 'grafite'); parede('y', GAR.x[0], 0.16, ...GAR.y, ...GAR.z, [], 'grafite'); dentro(GAR, 'grafite');
  for (let x = 1.72; x < 6.5; x += 0.155) cs.push(cx([x, 1.24, 0.2], [x + 0.115, 1.33, 2.75], 'ripa', { gira: 1 }));
  // sala
  vidraca('x', 2.4, 7.6, 19.84, 0.2, 3.2, 6); parede('y', SALA.x[1] - 0.16, 0.16, 2.4, 9, ...SALA.z, [[2.4, 7.4, 0.2, 3.2]], 'gesso'); vidraca('y', 19.9, 2.4, 7.4, 0.2, 3.2, 3); dentro(SALA);
  cs.push(cx([7.6, 2.4, 0.2], [20, 9, 0.215], 'madeiraPiso'), cx([14, 6.2, 0.2], [14.14, 9, 3.2], 'gesso'), cx([8.6, 8.2, 0.215], [13.4, 8.8, 2.4], 'ripa', { gira: 1 }), cx([9.2, 6.4, 0.215], [12.6, 7.3, 1.12], 'marmore'));
  cs.push(cx([15, 5.4, 0.215], [18.4, 6.3, 0.62], 'tecido'), cx([15, 6.1, 0.215], [18.4, 6.35, 1.0], 'tecido'), cx([15.9, 4, 0.215], [17.3, 4.7, 0.5], 'marmore'), cx([9.4, 3.9, 0.9], [12.4, 4.9, 0.97], 'madeiraPiso'), cx([10, 4.3, 0.215], [10.12, 4.5, 0.9], 'aluminio'), cx([11.7, 4.3, 0.215], [11.82, 4.5, 0.9], 'aluminio'));
  // andar de cima
  const pele = troca ? 'chapa' : 'fachada';
  parede('x', CIMA.y[0], 0.16, ...CIMA.x, ...CIMA.z, VAOS.cimaFrente, pele, 1); parede('y', CIMA.x[1] - 0.16, 0.16, ...CIMA.y, ...CIMA.z, VAOS.cimaDir, pele, 1); parede('y', CIMA.x[0], 0.16, ...CIMA.y, ...CIMA.z, [], pele, 1); dentro(CIMA);
  if (!troca) { for (let x = 4.02; x < 19; x += 0.21) if (!VAOS.cimaFrente.some(([a, b]) => x > a - 0.14 && x < b)) cs.push(cx([x, -0.27, 3.55], [x + 0.14, -0.2, 6.5], 'ripa', { gira: 1 })); for (let y = -0.2; y < 7.1; y += 0.21) if (!(y > 1.06 && y < 3.6)) cs.push(cx([19, y, 3.55], [19.07, y + 0.14, 6.5], 'ripa', { gira: 1 })); }
  else for (let x = 4.0; x < 19; x += 1.25) if (!VAOS.cimaFrente.some(([a, b]) => x > a - 0.02 && x < b)) cs.push(cx([x - 0.012, -0.212, 3.55], [x + 0.012, -0.2, 6.5], 'aluminio'));
  VAOS.cimaFrente.forEach(([a, b, u, v], i) => vidraca('x', -0.12, a, b, u, v, i ? 3 : 2)); VAOS.cimaDir.forEach(([a, b, u, v]) => vidraca('y', 18.9, a, b, u, v, 1));
  cs.push(cx([4.2, 3.7, 3.55], [18.8, 3.82, 6.5], 'gesso'), cx([12.9, 0, 3.55], [13.02, 3.7, 6.5], 'gesso'), cx([13.8, 0.1, 3.56], [14.4, 0.22, 6.2], 'tecido'), cx([9.3, 0.1, 3.9], [9.9, 0.22, 6.2], 'tecido'));
  cs.push(caixaDe(EMPENA, 'pedra'));
  // deck, piscina e jardim
  for (let y = -2.8, i = 0; y < 2.35; y += 0.2, i++) cs.push(cx([7.62, y, 0], [20.6, y + 0.175, 0.2], 'madeiraPiso', { uv: (i * 0.618) % 1 }));
  cs.push(cx([9.4, -6.9, 0], [20.6, -3.2, 0.16], 'marmore'), cx([9.9, -6.4, 0.161], [20.1, -3.7, 0.165], 'agua'));
  for (let i = 0; i < 5; i++) cs.push(cx([1.6, -1.2 - i * 1.3, 0], [6.2, -0.25 - i * 1.3, 0.08], 'laje'));
  cs.push(cx([-2.6, 10.4, 0], [23.8, 11.3, 1.5], 'folha'));
  if (troca) { for (const x of [11.2, 20.35]) for (const y of [-2.6, 0.2]) cs.push(cx([x, y, 0.2], [x + 0.14, y + 0.14, 2.95], 'aluminio')); cs.push(cx([11.2, -2.6, 2.95], [20.5, -2.46, 3.12], 'aluminio'), cx([11.2, 0.2, 2.95], [20.5, 0.34, 3.12], 'aluminio')); for (let x = 11.3; x < 20.4; x += 0.42) cs.push(cx([x, -2.75, 3.12], [x + 0.08, 0.5, 3.3], 'ripa')); }
  for (const [x, y, h, r, s] of [[-1.2, -3.6, 3.1, 1.9, 7], [22.6, -1.2, 2.6, 1.55, 11], [23, 6.8, 3.4, 1.9, 19], [3.6, 11, 3.2, 1.7, 29]]) { const t = arvore(x, y, h, r, s); cs.push(...t.cs); es.push(...t.es); }
  return { cs, es };
}

const texturas = { aco: V10 + 't-aco-galvanizado.png', cimenticia: V10 + 't-placa-cimenticia.png', carvalho: V10 + 't-carvalho.png', gesso: V10 + 't-gesso.png', marmore: SAIDA + '/textura-marmore.png' };
const materiais = {
  papel: { cor: [0.86, 0.85, 0.825], aspero: 0.9, reflexo: 0.02 }, mesa: { cor: [0.83, 0.815, 0.78], aspero: 0.85, reflexo: 0.02 },
  aco: { cor: [0.4, 0.43, 0.48], aspero: 0.35, reflexo: 0.2 }, concreto: { cor: [0.8, 0.8, 0.8], textura: 'cimenticia', escala: 6, aspero: 0.9 }, duto: { cor: [0.74, 0.77, 0.8], textura: 'aco', escala: 1.5, aspero: 0.3, reflexo: 0.3 },
  eletrica: { cor: [0.92, 0.62, 0.03], aspero: 0.5 }, agua: { cor: [0.03, 0.12, 0.17], aspero: 0.04, reflexo: 0.06 }, esgoto: { cor: [0.3, 0.17, 0.1], aspero: 0.5 },
  laje: { cor: [0.8, 0.79, 0.77], aspero: 0.8, reflexo: 0.03 }, gesso: { cor: [0.84, 0.82, 0.78], aspero: 0.8 }, grafite: { cor: [0.075, 0.075, 0.078], aspero: 0.7 }, chapa: { cor: [0.05, 0.052, 0.056], aspero: 0.42, reflexo: 0.08 },
  fachada: { cor: [0.2, 0.12, 0.07], aspero: 0.7 }, ripa: { cor: [0.8, 0.74, 0.68], textura: 'carvalho', escala: 2.4, aspero: 0.55, reflexo: 0.035, varia: 0.22 }, madeiraPiso: { cor: [0.62, 0.56, 0.5], textura: 'carvalho', escala: 3.2, aspero: 0.5, reflexo: 0.04, varia: 0.2 },
  pedra: { cor: [0.82, 0.79, 0.74], textura: 'marmore', escala: 4.2, aspero: 0.6 }, marmore: { cor: [0.92, 0.9, 0.87], textura: 'marmore', escala: 3, aspero: 0.3 }, tecido: { cor: [0.62, 0.59, 0.54], aspero: 1, reflexo: 0 },
  aluminio: { cor: [0.022, 0.022, 0.024], aspero: 0.35, reflexo: 0.06 }, vidro: { tipo: 'vidro', cor: [0.86, 0.9, 0.89], aspero: 0, reflexo: 0.07 },
  grama: { cor: [0.42, 0.44, 0.29], textura: 'cimenticia', escala: 2.6, aspero: 1, reflexo: 0 }, folha: { cor: [0.17, 0.215, 0.11], aspero: 0.9, reflexo: 0.02, varia: 0.3 }, folhaClara: { cor: [0.27, 0.31, 0.16], aspero: 0.9, reflexo: 0.02, varia: 0.3 }, tronco: { cor: [0.2, 0.15, 0.11], aspero: 0.9 },
};
export const camera = { olho: [37, -36, 22.5], alvo: [10.6, 1.2, 2.2], abre: 32.5, lente: 0.05, desvio: [-0.02, -0.24] };

/** Vista baixa, da beira da piscina, para o último slide. */
const cameraPerto = { olho: [27.5, -21, 3.1], alvo: [11.6, 0.6, 3.5], abre: 31, lente: 0.09, desvio: [0, -0.12] };

if (process.argv[1].endsWith('I10-cena.mjs')) {
const teste = process.argv.includes('teste'), so = process.argv.slice(2).filter(a => a !== 'teste');
const L = teste ? 700 : 1620, amostras = teste ? 90 : 900;
mkdirSync(SAIDA, { recursive: true });
const cenas = { volume: () => ({ cs: volume(), es: [] }), estrutura: () => ({ cs: estrutura(), es: [] }), pronta: () => pronta(false), troca: () => pronta(true), perto: () => pronta(false) };
await renderizar(Object.keys(cenas).filter(n => !so.length || so.includes(n)).map(n => {
  const { cs, es } = cenas[n]();
  return {
    arquivo: `${SAIDA}/I10-${n}${teste ? '-teste' : ''}.jpg`, w: L, h: L, amostras, exposicao: 1.0, contraste: 1.04, teto: 5, texturas, materiais, camera: n === 'perto' ? cameraPerto : camera,
    ceu: [[0.5, 0.49, 0.47], [0.4, 0.45, 0.54]], fundo: [0.9, 0.88, 0.84],
    luzes: [{ p: [-30, -46, 36], u: [3.6, 4.8, 7.8], v: [7.8, -6, 0], e: [98, 88, 72] },
      ...(['pronta', 'troca', 'perto'].includes(n) ? [{ p: [8.2, 8.8, 3.18], u: [11.4, 0, 0], v: [0, -6, 0], e: [2.9, 1.95, 1.08] }, { p: [4.3, 3.6, 6.48], u: [14.4, 0, 0], v: [0, -3.4, 0], e: [3.2, 2.15, 1.2] }] : [])],
    caixas: [cx([-400, -400, -3], [400, 400, -0.56], 'mesa'), ...cs], esferas: es,
  };
}));
}
