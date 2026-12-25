// Quanto calor passa por 1 m² de parede. Post de 08/01/2027.
// Conta: transmitância x 10 °C de diferença = watts por m². LSF 0,70 (Bezerra et al., ENCAC 2023) e parede de tijolo cerâmico de 14 cm no total, com emboço, 2,48 (NBR 15220-3).
// Ideia: cada watt que atravessa a parede acende uma lâmpada do lado de dentro. Só a luz muda, então cada lâmpada é traçada uma vez e depois somada.
import { cil, cx, feita, frio, neutro, produzir, refletor, sai, sorteio, texturas } from './acervo3d.mjs';
import { projetar } from './cena3d.mjs';
import { tituloVivo } from './video.mjs';

const W = 1080, H = 1350, N = 5;
const reboco = await feita('reboco'), barro = await feita('barro-claro');

// Duas amostras de parede, de 1 m por 1 m, em pé. A frente (y = 0) é o lado de dentro. À direita de cada uma, uma faixa sem revestimento mostra do que ela é feita.
const X1 = -1.09, X2 = 0.09, FAIXA = 0.79;
function paredeLsf(x) {
  const r = [], camada = (y0, y1, m, d = 0) => r.push(cx([x + d, y0, 0], [x + 1 - d, y1, 1 - d], m));
  r.push(cx([x, 0, 0], [x + FAIXA, 0.0125, 1], 'gesso')); camada(0.0195, 0.1025, 'la', 0.004); camada(0.1025, 0.1145, 'osb'); camada(0.1145, 0.1195, 'membrana'); camada(0.1195, 0.1315, 'cimenticia');
  for (const c of [0.0, 0.4, 0.8, 0.96]) r.push(cx([x + c, 0.0126, 0], [x + c + 0.0415, 0.0175, 1.001], 'aco'), cx([x + c, 0.0126, 0], [x + c + 0.005, 0.1024, 1.001], 'aco'), cx([x + c, 0.0975, 0], [x + c + 0.0415, 0.1024, 1.001], 'aco'));
  r.push(cx([x + 0.9585, 0.0126, 0], [x + 1.001, 0.0175, 1.0], 'aco'), cx([x + 0.996, 0.0126, 0], [x + 1.001, 0.1024, 1.0], 'aco'));
  return r;
}
function paredeBloco(x) { // tijolo de seis furos deitado, 14 cm, com reboco dos dois lados
  const r = [cx([x, 0, 0], [x + FAIXA, 0.022, 1], 'reboco'), cx([x + 0.002, 0.03, 0], [x + 0.945, 0.15, 0.999], 'argamassa'), cx([x, 0.158, 0], [x + 1, 0.18, 1], 'reboco')], s = sorteio(9), hB = 0.19, junta = 0.0105;
  for (let i = 0; i < 5; i++) {
    const z = i * (hB + junta), desl = i % 2 ? 0.12 : 0;
    r.push(cx([x + 0.003, 0.03, z + hB], [x + 0.992, 0.15, z + hB + junta], 'argamassa'));
    for (let a = -desl; a < 1; a += 0.2505) { const x0 = Math.max(0, a), x1 = Math.min(1, a + 0.24), topo = Math.min(1, z + hB); if (x1 - x0 < 0.02) continue;
      const ultimo = x1 > 0.985, u = s();
      if (!ultimo) { r.push(cx([x + x0, 0.022, z], [x + x1, 0.158, topo], 'barro', { uv: u })); continue; }
      // a ponta que aparece no corte tem os seis furos
      const e = 0.011, yy = [0.022, 0.0675 - e / 2, 0.1125 - e / 2, 0.158], zz = [z, z + hB / 2, topo];
      r.push(cx([x + x0, 0.022, z], [x + x1 - 0.05, 0.158, topo], 'barro', { uv: u }), cx([x + x1 - 0.0505, 0.03, z + 0.009], [x + x1 - 0.049, 0.15, topo - 0.009], 'barroFundo', { uv: u }));
      for (const y of [0.022, 0.0675 - e / 2, 0.1125 - e / 2, 0.158 - e]) r.push(cx([x + x1 - 0.05, y, z], [x + x1, y + e, topo], 'barro', { uv: u }));
      for (const q of [zz[0], zz[1] - e / 2, zz[2] - e]) r.push(cx([x + x1 - 0.05, yy[0], q], [x + x1, yy[3], q + e], 'barro', { uv: u }));
    }
  }
  return r;
}
// lâmpadas: soquete preto e bulbo, em grade de 5 x 5
const lamp = (x, i) => [x + 0.09 + (i % N) * 0.1525, -0.062, 0.86 - Math.floor(i / N) * 0.18];
const soquetes = [X1, X2].flatMap(x => Array.from({ length: N * N }, (_, i) => { const [a, , c] = lamp(x, i); return cil([a - 0.017, -0.034, c - 0.017], [a + 0.017, 0, c + 0.017], 0.017, 1, 'soquete'); }));
const bulbos = (x, fora) => Array.from({ length: N * N }, (_, i) => i).filter(i => i !== fora).map(i => ({ c: lamp(x, i), r: 0.03, m: 'bulbo' }));

// a ordem em que acendem: espalhada, para não parecer placar
const ordem = [12, 6, 18, 8, 16, 2, 22, 10, 14, 0, 24, 4, 20, 7, 17, 11, 13, 1, 23, 5, 19, 3, 21, 9, 15];
const materiais = {
  gesso: { cor: [0.8, 0.79, 0.77], textura: 'gesso', escala: 0.9, aspero: 0.85, reflexo: 0.02, relevo: 0.5 }, la: { cor: [1, 0.96, 0.82], textura: 'la', escala: 0.3, aspero: 1, reflexo: 0, relevo: 1.2 }, osb: { textura: 'osb', escala: 0.5, aspero: 0.8 }, membrana: { cor: [0.03, 0.035, 0.04] }, cimenticia: { textura: 'cimenticia', escala: 0.9, aspero: 0.85 },
  aco: { cor: [0.95, 0.98, 1.02], textura: 'aco', escala: 0.3, aspero: 0.3, reflexo: 0.22 }, reboco: { textura: 'reboco', escala: 0.95, aspero: 0.95, reflexo: 0.01, relevo: 2.4 }, argamassa: { cor: [0.5, 0.48, 0.45], aspero: 1, reflexo: 0 }, barro: { textura: 'barro', escala: 0.6, aspero: 0.9, reflexo: 0.02, varia: 0.25 }, barroFundo: { cor: [0.35, 0.3, 0.28], textura: 'barro', escala: 0.6, aspero: 1, reflexo: 0 },
  soquete: { cor: [0.015, 0.015, 0.015], aspero: 0.4 }, bulbo: { cor: [0.34, 0.32, 0.3], aspero: 0.12, reflexo: 0.06 }, acesa: { tipo: 'lampada', brilha: [13, 7.8, 3.3] }, chao: { cor: [0.05, 0.049, 0.048], textura: 'cimenticia', escala: 1.6, aspero: 0.3, reflexo: 0.05 },
};
const camera = { olho: [1.02, -4.35, 1.32], alvo: [0.02, 0, 0.42], abre: 40.2, lente: 0.004, desvio: [0.008, 0.016] };
const caixas = [cx([-9, -9, -0.1], [9, 9, 0], 'chao'), ...paredeLsf(X1), ...paredeBloco(X2)];
const cena = { texturas: { ...texturas('gesso', 'la', 'osb', 'cimenticia', 'aco'), reboco, barro }, materiais, caixas, cilindros: soquetes, esferas: [], camera, exposicao: 1.15, contraste: 1.05, teto: 9 };
const acesas = [...ordem.slice(0, 7).map(i => [X1, i]), ...ordem.map(i => [X2, i])];
const grupos = { ambiente: { luzes: [refletor([-3.2, -3.4, 3.6], [0, 0, 0.5], 1.6, 1.2, frio(13)), refletor([3.4, -1.4, 2.6], [0.6, 0, 0.5], 1.2, 1.4, neutro(9))], ceu: [[0.006, 0.006, 0.008], [0.016, 0.018, 0.024]], esferas: [...bulbos(X1), ...bulbos(X2)], amostras: 700 } };
acesas.forEach(([x, i], k) => { grupos['l' + k] = { pontos: [{ c: lamp(x, i), r: 0.034, e: [0.066, 0.0365, 0.0148] }], esferas: [...bulbos(X1, x === X1 ? i : -1), ...bulbos(X2, x === X2 ? i : -1), { c: lamp(x, i), r: 0.03, m: 'acesa' }], amostras: 170 }; });

const INI = 0.5, PASSO = 0.17, brilho = (k, s) => { const t = s - INI - k * PASSO; return t <= 0 ? 0 : sai(t / 0.5) * (1 + 0.35 * Math.exp(-t * 9)); };
const pesos = f => { const s = f / 30, v = { ambiente: 1 }; for (let k = 0; k < 7; k++) v['l' + k] = brilho(k, s); for (let k = 0; k < 25; k++) v['l' + (7 + k)] = brilho(k, s) * (k === 24 ? 0.8 : 1); return v; };
const meio = x => projetar(camera, [x + 0.5, 0, 0], W, H);
const [bx] = meio(X2);

await produzir({
  nome: '14-steel-frame-esquenta-conforto-termico', w: W, h: H, dur: 8.2, filme: { cena, grupos, pesos, filtro: 5 },
  html: `${tituloVivo(['Quanto calor passa', 'por 1 m² de parede'], 62, 108)}<p class="txt" style="top:318px">Com 10 °C de diferença entre os dois lados.<br>Cada lâmpada vale 1 W.</p>
<div class="abs col" style="left:72px"><p class="watts" data-t><span id="a">7,0</span> W</p><p class="nome" data-t>Light Steel Frame<br>com lã de vidro</p></div>
<div class="abs col" style="left:${Math.round(bx - 220)}px"><p class="watts" data-t><span id="b">24,8</span> W</p><p class="nome" data-t>Tijolo cerâmico,<br>14 cm com reboco</p></div>
<p class="txt fonte" style="top:1184px">Transmitância de 0,70 e 2,48 W/m²K. ENCAC e NBR 15220-3</p>`,
  css: `.fonte{font-size:34px;color:#a3a09a}.col{top:950px}.watts{font-size:118px;font-weight:300;letter-spacing:-.06em;line-height:1;white-space:nowrap}.nome{font-size:38px;font-weight:500;letter-spacing:-.025em;line-height:1.28;margin-top:16px}`,
  seek: `s=>{let a=0,b=0;for(let k=0;k<25;k++){const v=sai((s-${INI}-k*${PASSO})/.3)*(k===24?.8:1);b+=v;if(k<7)a+=v}um('#a').textContent=num(a,1);um('#b').textContent=num(b,1)}`,
});
