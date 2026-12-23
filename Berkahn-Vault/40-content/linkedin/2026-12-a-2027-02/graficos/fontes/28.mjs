// Reforma tributária: contratar a obra ou comprar a casa pronta. Post de 15/03/2027. Contas do artigo reforma-tributaria-empreitada-incorporacao.
// Ideia: a página inteira é a conta. Terra é o terreno, estrutura é a obra e o preto é a margem, sempre na mesma escala e no mesmo lugar.
// A capa já é o gráfico; o segundo slide só põe os números em cima. O que sai da conta vira papel em branco, e o imposto é a faixa branca.
import { exportarPaginas, foto, img, lista, titulo, veu } from './paginas.mjs';

const PAUTAS = 'Docs/banco-imagens/capas-blog/20-pautas-2026-09/', W = 1080, H = 1350, px = mil => mil * 0.75; // R$ 1,8 milhão enche os 1350 px
const TERRENO = 400, OBRA = 900, MARGEM = 500, yObra = px(MARGEM), yTerra = px(MARGEM + OBRA);
const ALIQ = 5.25, IMPOSTO = { obra: 47.25, especial: 37.44, regular: 67.62 }; // R$ mil, alíquotas de 2027
const CASA = PAUTAS + 'financiar-construcao-light-steel-frame/scenario-01.webp', TERRA = PAUTAS + 'entrada-financiamento-construcao/scenario-01.webp', PERFIS = PAUTAS + 'entrada-financiamento-construcao/scenario-02.webp';
const casa = await foto(CASA, { corte: [452, 4, 1040, 650], w: W, h: px(OBRA), contraste: 1.1, satur: 0.7 });
const terra = await foto(TERRA, { corte: [40, 640, 1080, 300], w: W, h: px(TERRENO), brilho: 1.2, contraste: 1.08 });
const obra = img(casa, `left:0;top:${yObra}px`), chao = img(terra, `left:0;top:${yTerra}px`), penumbra = veu(yObra, px(OBRA), 'rgba(0,0,0,.55)', 'rgba(0,0,0,.1)');
const papel = (y, h) => `<i class="abs papel" style="top:${y}px;height:${h}px"></i>`;
const valor = (y, n, nome, cor = '#fff') => `<p class="abs val" data-t style="top:${y}px;color:${cor}">${n}</p><p class="txt" style="top:${y + 90}px;color:${cor}">${nome}</p>`;
const sub = (y, t, estilo = '') => `<p class="txt" style="top:${y}px;right:72px;${estilo}">${t}</p>`;

const capa = `${obra}${chao}${titulo(['Construir ou', 'comprar pronto'], 40, 114)}${sub(306, 'O imposto de cada caminho em 2027', 'font-size:42px;line-height:1')}`;
const pronta = `${obra}${chao}${penumbra}${titulo(['Quem compra pronto', 'paga a casa inteira'], 52, 92)}${sub(268, 'Exemplo de R$ 1,8 milhão, com R$ 500 mil de margem')}
${valor(yObra + 38, 'R$ 900 mil', 'obra')}${valor(yTerra + 30, 'R$ 400 mil', 'terreno')}`;
const contratada = `${papel(0, yObra)}${obra}${penumbra}${papel(yTerra, px(TERRENO))}${titulo(['Quem tem o terreno', 'contrata só a obra'], 52, 92, 'color:#000')}${sub(268, 'A mesma casa, sem margem de revenda', 'color:#000')}
${valor(yObra + 38, 'R$ 900 mil', 'nota da construtora')}${valor(yTerra + 30, 'Já é seu', 'terreno, fora da nota', '#000')}`;

// 4 · a página inteira é a nota e a faixa branca, no topo, tem 5,25% da altura
const nota = await foto(CASA, { corte: [560, 0, 819, 1024], w: W, h: H, contraste: 1.1, satur: 0.7, brilho: 0.9 }), faixa = H * ALIQ / 100;
const aliquota = `${img(nota)}${veu(0, 760, 'rgba(0,0,0,.84)', 'rgba(0,0,0,.12)')}${veu(640, 710, 'transparent', 'rgba(0,0,0,.94) 58%')}<i class="abs imposto" style="left:0;right:0;top:0;height:${faixa}px"></i>
<p class="abs val" data-t style="top:118px;font-size:236px;letter-spacing:-.07em">5,25%</p>${sub(372, 'da nota, somando CBS e IBS')}
${sub(958, 'Se esta página fosse a nota da obra, o imposto seria a faixa branca lá em cima.', 'font-size:44px;line-height:1.28')}${sub(1112, 'Alíquota de 2027, a partir de março, já com a redução de 50% que a lei dá para obra e venda de imóvel.', 'font-size:34px;line-height:1.32')}`;

// 5 · os dois caminhos em colunas, na mesma escala, com o imposto em branco no alto de cada uma
const e = 0.42, LC = 440, base = 1094, x2 = W - 72 - LC;
const casinha = await foto(CASA, { corte: [560, 40, 756, 650], w: LC, h: Math.round(OBRA * e), contraste: 1.1, satur: 0.7 }), terrinha = await foto(TERRA, { corte: [60, 640, 786, 300], w: LC, h: Math.round(TERRENO * e), brilho: 1.2, contraste: 1.08 });
const hObra = Math.round(OBRA * e), hTerra = Math.round(TERRENO * e), hMargem = Math.round(MARGEM * e), topo1 = base - hObra, topo2 = base - hTerra - hObra - hMargem;
const tira = (x, y, mil) => `<i class="abs imposto" style="left:${x}px;width:${LC}px;top:${y - mil * e}px;height:${mil * e}px"></i>`;
const colunas = `${titulo(['Quanto é o imposto', 'em cada caminho'], 52, 92)}
${img(casinha, `left:72px;top:${topo1}px`)}${tira(72, topo1, IMPOSTO.obra)}
${img(terrinha, `left:${x2}px;top:${base - hTerra}px`)}${img(casinha, `left:${x2}px;top:${base - hTerra - hObra}px`)}<i class="abs margem" style="left:${x2}px;width:${LC}px;top:${topo2}px;height:${hMargem}px"></i>${tira(x2, topo2, IMPOSTO.regular)}
<p class="abs num" data-t style="left:72px;top:${topo1 - 146}px">R$ 47 mil</p><p class="txt" style="top:${topo1 - 74}px;left:72px">na obra</p>
<p class="abs num" data-t style="left:${x2 + 30}px;top:${topo2 + 40}px;font-size:60px">R$ 37 a 68 mil</p><p class="txt" style="top:${topo2 + 106}px;left:${x2 + 30}px">na casa pronta</p>
${sub(1114, 'O imposto é a faixa branca, na escala do preço. Casa de 250&nbsp;m², com terreno e preço de venda de exemplo.', 'font-size:35px;line-height:1.3')}`;

// 6 · a frase que vale R$ 34 mil: duas notas para o mesmo contrato, em barras na mesma escala
const barra = async (y, mil) => { const larg = Math.round(mil * 0.98); return img(await foto(CASA, { corte: [500, 60, 1000, 1000 * 210 / larg], w: larg, h: 210, contraste: 1.1, satur: 0.7 }), `left:0;top:${y}px`); };
const preco = `${titulo(['O preço já inclui', 'o imposto novo?'], 60, 112)}${sub(312, 'Contrato de R$ 900 mil, duas formas de cobrar')}
${await barra(424, 912.7)}<p class="abs num" data-t style="left:72px;top:650px">R$ 912,7 mil</p>${sub(728, 'tira os 3,65% de PIS e Cofins e soma os 5,25%', 'font-size:36px')}
${await barra(824, 947.3)}<i class="abs imposto" style="left:894px;width:34px;top:824px;height:210px"></i><p class="abs num" data-t style="left:72px;top:1050px">R$ 947,3 mil</p>${sub(1128, 'só soma os 5,25% por cima, R$ 34,6 mil a mais', 'font-size:36px')}`;

// 7 · o dobro de alíquota ocupa o dobro da página
const pacote = await foto(PERFIS, { corte: [0, 0, 1106, 922], w: W, h: H * 2 / 3, contraste: 1.08, satur: 0.75, brilho: 0.96 }), junto = await foto(CASA, { corte: [470, 150, 1040, 434], w: W, h: H / 3, contraste: 1.1, satur: 0.7, brilho: 0.86 });
const material = `${img(pacote, 'left:0;top:0')}${img(junto, `left:0;top:${H * 2 / 3}px`)}${veu(0, H * 2 / 3, 'rgba(0,0,0,.72)', 'rgba(0,0,0,.24)')}${veu(H * 2 / 3, H / 3, 'rgba(0,0,0,.5)', 'rgba(0,0,0,.78)')}
${titulo(['Material comprado', 'à parte paga o dobro'], 60, 96)}<p class="abs val" data-t style="top:610px;font-size:168px;letter-spacing:-.065em">10,5%</p>${sub(796, 'perfil, placa e cimento por sua conta')}
<p class="abs val" data-t style="top:${H * 2 / 3 + 34}px;font-size:118px;letter-spacing:-.065em">5,25%</p>${sub(H * 2 / 3 + 164, 'o mesmo material no contrato da construtora')}`;

const contador = `${chao}${titulo(['Leve estas três', 'ao contador'], 84, 124)}
${lista([[1, 'O preço da obra já inclui CBS e IBS, e como ficam as parcelas depois de março?'], [2, 'Em qual regime tributário está a construtora?'], [3, 'A casa pronta está no regime especial da incorporação?']], 'top:420px')}
${sub(906, 'A conta completa está no artigo do site.', 'font-size:40px')}`;

await exportarPaginas('28-reforma-tributaria-empreitada-incorporacao', {
  w: W, h: H, paginas: [{ html: capa }, { html: pronta }, { html: contratada, fundo: 'claro' }, { html: aliquota }, { html: colunas }, { html: preco }, { html: material }, { html: contador }],
  css: `.val{left:72px;font-size:88px;font-weight:300;letter-spacing:-.055em;line-height:1;white-space:nowrap}.num{font-size:68px;font-weight:300;letter-spacing:-.055em;line-height:1;white-space:nowrap}
.papel{left:0;right:0;background:#F4F2EC}.imposto{background:#fff}.margem{border:5px solid #fff;border-bottom:0}.lt li{font-size:42px;padding:16px 0;grid-template-columns:64px 1fr}.lt .mq{width:64px;height:64px;font-size:38px}`,
});
