// Custo por m² em 2027. Números do rascunho custo-steel-frame-m2-2026 (edição 2027): Índice Arquitecasa Steel Frame,
// Sudeste, novembro de 2026, publicado em 14/12/2026. Conferir a edição de dezembro na véspera.
// Ideia: um canto de casa com exatamente 1 m² de piso. A estrutura não muda, o acabamento veste a peça e o preço sobe.
// As maquetes saem de 32-cena.mjs e ficam em maquetes/.
import sharp from 'sharp';
import { projetar } from './cena3d.mjs';
import { camera, cameraPilhas } from './32-cena.mjs';
import { exportarPaginas, foto, img, titulo, veu } from './paginas.mjs';

const W = 1080, H = 1350, MAQ = 'Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos/fontes/maquetes/';
const PRECO = { popular: 3240.73, medio: 4587.70, alto: 6290.00 }, AREA = 300, PLACA = 100000;
const real = (v, c = 2) => v.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
const cheia = async nome => img(await foto(`${MAQ}32-${nome}.jpg`, { w: W, h: H, satur: 1, contraste: 1 }), 'left:0;top:0');

/** Cota de 1 m nas duas bordas do piso, acompanhando a perspectiva da maquete. */
const cota = (() => {
  const p = q => projetar(camera, q, W, H), linha = (a, b, afasta) => {
    const [ax, ay] = p(a), [bx, by] = p(b), L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L, [ox, oy] = [-uy * afasta, ux * afasta];
    const P = (t, k = 1) => `${(ax + ux * L * t + ox * k).toFixed(1)} ${(ay + uy * L * t + oy * k).toFixed(1)}`, meio = [ax + ux * L / 2 + ox * 1, ay + uy * L / 2 + oy * 1], vao = 58 / L;
    return `<path d="M${P(0, 0.55)}L${P(0, 1.4)}M${P(1, 0.55)}L${P(1, 1.4)}M${P(0)}L${P(0.5 - vao)}M${P(0.5 + vao)}L${P(1)}"/><text x="${meio[0]}" y="${meio[1] + 13}">1 m</text>`;
  };
  return `<svg class="abs cota" width="${W}" height="${H}">${linha([0, 0, -0.2], [1, 0, -0.2], 32)}${linha([1, 0, -0.2], [1, 1, -0.2], 32)}</svg>`;
})();
const preco = (v, nome) => `<p class="abs preco" data-t><small>R$</small>${real(v)}</p><p class="txt" style="top:1182px">por m² no Sudeste, acabamento ${nome}</p>`;

// capa: a mesma maquete em três acabamentos, cortada em faixas
const faixas = [[0, 0.392, 'alto'], [0.392, 0.62, 'medio'], [0.62, 1, 'popular']];
const base = await sharp(`${MAQ}32-alto.jpg`).metadata();
const composta = await sharp({ create: { width: base.width, height: base.height, channels: 3, background: '#000' } }).composite(await Promise.all(faixas.map(async ([a, b, n]) => {
  const x = Math.round(base.width * a), w = Math.round(base.width * b) - x;
  return { input: await sharp(`${MAQ}32-${n}.jpg`).extract({ left: x, top: 0, width: w, height: base.height }).toBuffer(), left: x, top: 0 };
}))).jpeg({ quality: 94 }).toBuffer();
const divisas = faixas.slice(1).map(([a]) => `<i class="abs" style="left:${W * a - 3}px;top:0;width:6px;height:${H * 0.655}px;background:linear-gradient(180deg,transparent,#fff 9%,#fff 88%,transparent)"></i>`).join('');

const total = p => PRECO[p] * AREA, [pe1, pe2] = [[0.28, 0.0], [1.07, 0.52]].map(([x, y]) => projetar(cameraPilhas, [x, y, -0.2], W, H));
const rotulo = ([x, y], nome, v) => `<p class="abs pilha" data-t style="left:${x - 170}px;top:${y + 30}px"><b>${nome}</b>R$ ${real(v / 1e6)} mi</p>`;

const paginas = [
  `<img class="ft" src="data:image/jpeg;base64,${composta.toString('base64')}" style="left:0;top:0;width:${W}px;height:${H}px">${divisas}${cota}${titulo(['Quanto custa 1 m²', 'de casa em 2027'], 1000, 110)}`,
  `${await cheia('estrutura')}${cota}${titulo(['A estrutura é a mesma'], 1008, 92)}<p class="txt" style="top:1122px;right:72px">Perfil de aço, lã mineral e placa não mudam de um padrão para outro. O preço muda no acabamento.</p>`,
  `${await cheia('popular')}${cota}${preco(PRECO.popular, 'popular')}`,
  `${await cheia('medio')}${cota}${preco(PRECO.medio, 'médio')}`,
  `${await cheia('alto')}${cota}${preco(PRECO.alto, 'alto')}`,
  `${await cheia('pilhas')}${rotulo(pe1, 'Médio', total('medio'))}${rotulo(pe2, 'Alto', total('alto'))}${titulo(['Numa casa de 300 m²'], 1006, 92)}
<p class="txt" style="top:1120px;right:72px">Cada placa vale R$ 100 mil. Trocar o médio pelo alto soma R$ ${real(total('alto') - total('medio'), 0)} à conta.</p>`,
  `${await cheia('corte')}${veu(300, 1050, 'transparent', 'rgba(0,0,0,.97) 38%')}${titulo(['Fora desse preço'], 640, 104)}
<ul class="abs fora">${['Projeto', 'Gerenciamento da obra', 'Terreno, taxas e ligações', 'Muro, piscina e paisagismo'].map(t => `<li data-t>${t}</li>`).join('')}</ul>
<p class="txt" style="top:1066px;right:72px;font-size:36px">A conta completa está no blog, pelo link do post. Maquetes ilustrativas. Fonte: Índice Arquitecasa Steel Frame, Sudeste, novembro de 2026.</p>`,
];

await exportarPaginas('32-custo-steel-frame-m2-2027', {
  w: W, h: H, paginas: paginas.map(html => ({ html })),
  css: `.cota path{stroke:#fff;stroke-width:5;fill:none}.cota text{fill:#fff;font:600 36px Manrope;letter-spacing:-.03em;text-anchor:middle}
.preco{left:66px;top:996px;font-size:184px;font-weight:300;letter-spacing:-.065em;line-height:1;white-space:nowrap}.preco small{font-size:70px;letter-spacing:-.04em;margin-right:20px}
.pilha{width:340px;text-align:center;font-size:44px;font-weight:500;letter-spacing:-.03em;line-height:1.24}.pilha b{display:block;font-size:38px;font-weight:500;color:#b9b9b9}
.fora{left:72px;right:72px;top:778px;list-style:none}.fora li{font-size:52px;font-weight:300;letter-spacing:-.04em;line-height:1.3}`,
});
