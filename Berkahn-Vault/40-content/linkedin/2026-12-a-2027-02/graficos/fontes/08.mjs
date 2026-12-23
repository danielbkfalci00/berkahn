// Orçamento antigo corrigido. Post de 29/03/2027. Atualizar PONTOS com o CUB e o INCC-M de fevereiro.
// CUB global SindusCon-SP e INCC-M FGV (SGS 7456 do Banco Central), janeiro de 2023 = 100.
// Ideia: dois contadores mecânicos partem de R$ 1 milhão e rodam mês a mês, cada um no seu índice.
import { cil, cx, desenhada, feita, frio, impressas, neutro, produzir, refletor, vai } from './acervo3d.mjs';
import { tituloVivo } from './video.mjs';

const W = 1080, H = 1080, PONTOS = [[0, 100, 100], [5, 102.2, 101.9], [11, 102.4, 103.0], [17, 104.7, 105.7], [23, 106.6, 109.5], [29, 109.0, 113.3], [35, 111.0, 116.2], [41, 116.1, 120.9], [46, 117.5, 123.8]]; // [meses desde jan/2023, CUB, INCC-M]
const FIM = PONTOS.at(-1)[0], INI = 0.6, RODA = 5.2;
const indice = (m, k) => { const i = Math.max(0, PONTOS.findIndex(p => p[0] >= m) - 1), a = PONTOS[i], b = PONTOS[i + 1] ?? a, t = b === a ? 0 : (m - a[0]) / (b[0] - a[0]); return a[k] + (b[k] - a[k]) * t; };
const mes = s => FIM * vai((s - INI) / RODA);

// tambor com os dez algarismos em volta; a letra é da marca
const [tambor] = await impressas([`<rect width="1024" height="1024" fill="#101011"/>${Array.from({ length: 10 }, (_, d) => `<text transform="translate(512 ${d * 102.4 + 88}) scale(9.6 1)" text-anchor="middle" font-weight="500" font-size="104" fill="#f4f2ec">${d}</text>`).join('')}`], 2048);
const [placaA, placaB] = await impressas(['CUB-SP', 'INCC-M'].map(t => `<rect width="1024" height="1024" fill="#c3c6c8"/><text transform="translate(512 772) scale(1 3.9)" text-anchor="middle" font-weight="700" font-size="186" letter-spacing="-8" fill="#131314">${t}</text>`));
const escovado = await feita('escovado', () => desenhada(`<rect width="1024" height="1024" fill="#8b8d90"/>${Array.from({ length: 900 }, (_, i) => `<rect x="${(i * 397) % 1024 - 300}" y="${((i * 7919) % 10240) / 10}" width="${200 + (i * 53) % 700}" height="1.3" fill="${i % 2 ? '#a5a7aa' : '#737578'}" opacity=".5"/>`).join('')}`));
const materiais = {
  tambor: { textura: 'tambor', aspero: 0.34, reflexo: 0.045 }, chapa: { cor: [0.1, 0.1, 0.104], textura: 'escovado', escala: 5, aspero: 0.34, reflexo: 0.12, bisel: 0.03 }, moldura: { cor: [0.62, 0.63, 0.65], textura: 'escovado', escala: 3, aspero: 0.26, reflexo: 0.26, bisel: 0.03 }, fundo: { cor: [0.008, 0.008, 0.009], aspero: 0.9 },
  placaA: { textura: 'placaA', aspero: 0.3, reflexo: 0.14, bisel: 0.012 }, placaB: { textura: 'placaB', aspero: 0.3, reflexo: 0.14, bisel: 0.012 }, parafuso: { cor: [0.7, 0.7, 0.72], aspero: 0.25, reflexo: 0.3 }, fenda: { cor: [0.02, 0.02, 0.02] }, vidro: { tipo: 'vidro', cor: [0.985, 0.99, 0.99], reflexo: 0.035 },
};
// face da chapa em y = 0, olhando para -y. Tambores atrás da janela
const R = 0.86, LT = 0.86, FOLGA = 0.05, N = 7, X0 = -3.55, LINHAS = [1.62, -1.42], camera = { olho: [-3.1, -15.5, 1.5], alvo: [0, 0, -0.1], abre: 35.6, lente: 0.1, desvio: [0.0, 0.235] };
const PASSOS = [0, 1, 2, 3, 4, 5, 6].map(i => X0 + i * (LT + FOLGA) + (i > 0 ? 0.24 : 0) + (i > 3 ? 0.24 : 0));
/** Posição de cada tambor, como num contador de verdade: o de cima só anda quando o de baixo passa do 9 para o 0. */
const giros = v => { const r = []; let resto = v, anda = 1; for (let i = N - 1; i >= 0; i--) { const d = i === N - 1 ? resto % 10 : Math.floor(resto + 1e-6) % 10, frac = i === N - 1 ? 0 : anda; r[i] = i === N - 1 ? d : d + frac; const baixo = i === N - 1 ? d : d + frac; anda = baixo > 9 ? baixo - 9 : 0; resto = Math.floor(resto + 1e-6) / 10; } return r; };
const cena = f => {
  const s = f / 30, m = mes(s), caixas = [cx([-30, 1.95, -30], [30, 2.2, 30], 'fundo')], cilindros = [];
  // chapa com duas janelas
  const J = LINHAS.map(z => [z - 0.72, z + 0.72]), xa = X0 - 0.16, xb = PASSOS[6] + LT + 0.16;
  caixas.push(cx([-7, 0, J[0][1]], [7, 0.24, 6.6], 'chapa'), cx([-7, 0, J[1][1]], [7, 0.24, J[0][0]], 'chapa'), cx([-7, 0, -9], [7, 0.24, J[1][0]], 'chapa'));
  J.forEach(([z0, z1], k) => {
    caixas.push(cx([-7, 0, z0], [xa, 0.24, z1], 'chapa'), cx([xb, 0, z0], [7, 0.24, z1], 'chapa'));
    for (const [a, b] of [[[xa - 0.12, -0.07, z1], [xb + 0.12, 0.02, z1 + 0.12]], [[xa - 0.12, -0.07, z0 - 0.12], [xb + 0.12, 0.02, z0]], [[xa - 0.12, -0.07, z0], [xa, 0.02, z1]], [[xb, -0.07, z0], [xb + 0.12, 0.02, z1]]]) caixas.push(cx(a, b, 'moldura'));
    caixas.push(cx([X0 - 0.28, -0.035, z1 + 0.27], [X0 + 1.9, 0.01, z1 + 0.83], k ? 'placaB' : 'placaA', { gira: 3 }));
    const v = 10000 * indice(m, k + 1); giros(v).forEach((g, i) => { const x = PASSOS[i]; cilindros.push(cil([x, 0.2, LINHAS[k] - R], [x + LT, 0.2 + 2 * R, LINHAS[k] + R], R, 0, 'tambor', { gira: 2, uv: ((g + 5.5) / 10) % 1 })); });
  });
  for (const [x, z] of [[-4.6, 3.4], [4.6, 3.4], [-4.6, 0.1], [4.6, 0.1]]) { cilindros.push(cil([x - 0.16, -0.06, z - 0.16], [x + 0.16, 0.01, z + 0.16], 0.16, 1, 'parafuso')); caixas.push(cx([x - 0.13, -0.066, z - 0.022], [x + 0.13, -0.05, z + 0.022], 'fenda', { rot: [0, 30 + x * 23 + z * 41, 0] })); }
  return { texturas: { tambor, placaA, placaB, escovado }, materiais, caixas, cilindros, camera, luzes: [refletor([-7, -11, 9], [0, 0, 0], 3.4, 2.4, neutro(74)), refletor([9, -8, 3], [1, 0, 0], 1.2, 5, frio(26))], ceu: [[0.12, 0.12, 0.125], [0.34, 0.35, 0.37]], fundo: [0, 0, 0], exposicao: 1.15, contraste: 1.07, teto: 6 };
};

await produzir({
  nome: '08-preco-steel-frame-cub-incc-2023-2026', w: W, h: H, dur: 8.2, filme: { cena, amostras: 80, sub: 4, lado: 2048 },
  html: `<i class="veu" style="top:0;height:420px;background:linear-gradient(180deg,rgba(0,0,0,.86) 40%,transparent)"></i><i class="veu" style="top:930px;height:150px;background:linear-gradient(180deg,transparent,rgba(0,0,0,.88) 70%)"></i>
${tituloVivo(['R$ 1 milhão orçado em', '2023, corrigido'], 58, 92)}<p class="txt" style="top:256px" id="mes">novembro de 2026</p><p class="txt" style="top:916px;font-size:34px;color:#b5b2ac">SindusCon-SP e FGV</p>`,
  seek: `s=>{const M=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'],m=Math.round(${FIM}*vai((s-${INI})/${RODA}));um('#mes').textContent=M[m%12]+' de '+(2023+Math.floor(m/12))}`,
});
