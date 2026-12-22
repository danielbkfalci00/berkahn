// Preço em três etapas, a partir do fluxo de lib/etapas-obra-data.ts (página /etapas-da-obra). Post de marca: sem link, só o caminho no site.
// Ideia: a mesma casa em maquete, da mesma câmera, ganha detalhe a cada etapa, e a faixa de preço na mesa encurta junto.
// As maquetes saem de I10-cena.mjs. A casa é ilustrativa e a faixa não tem número de propósito: mostra só que a precisão cresce.
import sharp from 'sharp';
import { projetar } from './cena3d.mjs';
import { camera } from './I10-cena.mjs';
import { exportarPaginas, foto, img, titulo } from './paginas.mjs';

const W = 1080, H = 1080, MAQ = 'Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos/fontes/maquetes/';
const LUZ = { satur: 0.96, contraste: 1.05, brilho: 1.075, tom: [1.012, 1, 0.965] }; // puxa o fundo para o off-white da marca
/** Desce a maquete para o título respirar: continua o fundo para cima, com a média das primeiras linhas, e corta o que sobra embaixo. */
const DESCE = 40;
async function descer(entrada, px) {
  const lado = (await sharp(entrada).metadata()).width, t = Math.round(px * lado / W);
  if (!t) return sharp(entrada).png().toBuffer();
  const linha = await sharp(await sharp(entrada).extract({ left: 0, top: 0, width: lado, height: 36 }).resize(24, 1, { fit: 'fill' }).png().toBuffer()).resize(lado, t, { fit: 'fill', kernel: 'cubic' }).png().toBuffer();
  const corpo = await sharp(entrada).extract({ left: 0, top: 0, width: lado, height: lado - t }).png().toBuffer();
  return sharp({ create: { width: lado, height: lado, channels: 3, background: '#ccc' } }).composite([{ input: linha, left: 0, top: 0 }, { input: corpo, left: 0, top: t }]).png().toBuffer();
}
const cheia = async (nome, desce = DESCE) => img(await foto(await descer(`${MAQ}I10-${nome}.jpg`, desce), { w: W, h: H, ...LUZ }), 'left:0;top:0');
const naMesa = p => { const [x, y] = projetar(camera, p, W, H); return [x, y + DESCE]; };

/** Tira preta sobre a mesa, na frente da maquete, com o nome deitado ao lado. parte: quanto da frente do terreno ela ocupa. */
const faixa = parte => {
  const x0 = 3.7, x1 = x0 + 20.7 * parte, y0 = -11.2, y1 = -10.35, z = -0.56;
  const q = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]].map(p => naMesa(p).map(v => v.toFixed(1)).join(' '));
  // eixos da mesa em pixels: o texto usa a mesma perspectiva
  const o = naMesa([x0, y1 + 0.52, z]), u = naMesa([x0 + 1, y1 + 0.52, z]), v = naMesa([x0, y1 - 0.48, z]), m = 1 / 25;
  const mat = [(u[0] - o[0]) * m, (u[1] - o[1]) * m, (v[0] - o[0]) * m, (v[1] - o[1]) * m, o[0], o[1]].map(n => n.toFixed(4)).join(' ');
  return `<svg class="abs" style="left:0;top:0" width="${W}" height="${H}"><path d="M${q.join('L')}Z"/><text transform="matrix(${mat})" font-family="Manrope" font-weight="600" font-size="37" letter-spacing="-.8">faixa de preço</text></svg>`;
};
const etapa = async (nome, n, chamada, parte, texto) => `${await cheia(nome)}${parte ? faixa(parte) : ''}${n ? `<b class="mq num">${n}</b>` : ''}${titulo([chamada], 58, 88, `left:${n ? 176 : 72}px`)}<p class="txt" style="top:812px;font-size:36px">${texto}</p>`;

// capa: a casa cortada nas três etapas
const cortes = [[0, 0.445, 'volume'], [0.445, 0.665, 'estrutura'], [0.665, 1, 'pronta']], m = await sharp(`${MAQ}I10-pronta.jpg`).metadata();
const juntas = await sharp({ create: { width: m.width, height: m.height, channels: 3, background: '#fff' } }).composite(await Promise.all(cortes.map(async ([a, b, n]) => {
  const x = Math.round(m.width * a); return { input: await sharp(`${MAQ}I10-${n}.jpg`).extract({ left: x, top: 0, width: Math.round(m.width * b) - x, height: m.height }).toBuffer(), left: x, top: 0 };
}))).png().toBuffer();
const composta = await foto(await descer(juntas, 128), { w: W, h: H, ...LUZ });
const divisas = cortes.slice(1).map(([a]) => `<i class="abs" style="left:${W * a - 3}px;top:250px;width:6px;height:${H - 250}px;background:#fff"></i>`).join('');

const paginas = [
  { html: `${img(composta, 'left:0;top:0')}${divisas}${titulo(['Quanto vai custar', 'a casa'], 58, 116)}<p class="txt" style="top:852px">O preço fica mais<br>preciso a cada etapa</p>` },
  { html: await etapa('volume', 1, 'Orçamento estimado', 1, 'No anteprojeto.<br>Mostra se a casa cabe<br>no investimento planejado.') },
  { html: await etapa('estrutura', 2, 'Orçamento preliminar', 0.52, 'Com arquitetura,<br>estrutura e instalações<br>em versão preliminar.') },
  { html: await etapa('pronta', 3, 'Orçamento analítico', 0.14, 'Item por item, com<br>os executivos prontos.<br>É o que vai para o contrato.') },
  { html: await etapa('troca', '', 'Mudar no papel', 0.14, 'Outra fachada e<br>um pergolado. Aqui custa<br>menos do que no canteiro.') },
  { fundo: 'preto', html: `${await cheia('perto', 0)}<i class="veu" style="top:560px;height:520px;background:linear-gradient(180deg,transparent,rgba(0,0,0,.92) 62%)"></i>${titulo(['A obra vem depois'], 730, 92)}
<p class="txt" style="top:846px;right:72px">As seis fases, da compra do terreno ao início da obra, estão no nosso site, na página Etapas da obra.</p>` },
];

await exportarPaginas('I10-preco-em-tres-etapas', { w: W, h: H, paginas: paginas.map(p => ({ fundo: 'claro', ...p })), css: '.num{left:72px;top:74px;width:78px;height:78px;font-size:42px}' });
