// Checklist do rascunho checklist-fiscalizar-obra-steel-frame (publicar em 25/01, antes do post de 10/02).
// Ideia: a foto é a obra e o número fica em cima do lugar exato que o dono precisa olhar.
import sharp from 'sharp';
import { exportarPaginas, foto, img, lista, marcador, titulo, veu } from './paginas.mjs';

const PAUTAS = 'Docs/banco-imagens/capas-blog/20-pautas-2026-09/', OBRAS = 'Docs/banco-imagens/obras-projetos/';
const CAPAS = 'Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/capas/';
const W = 1080, H = 1350;

// 1 · capa: parede pronta, quebrada para conferir o que ficou dentro
const parede = await foto(PAUTAS + 'manutencao-casa-steel-frame/scenario-03.webp', { corte: [0, 0, 819, 1024], w: W, h: H, brilho: 1.02 });
const capa = `${img(parede)}${veu(560, 790, 'transparent', 'rgba(0,0,0,.93) 62%')}
${titulo(['20 pontos para', 'conferir antes de', 'fechar a parede'], 846, 112)}`;

// 2 · documentos: o terreno antes da primeira peça
const lote = await foto(PAUTAS + 'entrada-financiamento-construcao/scenario-01.webp', { corte: [612, 0, 819, 1024], w: W, h: H, brilho: 1.12 });
const documentos = `${img(lote)}${veu(0, 420, 'rgba(0,0,0,.34)', 'transparent')}${veu(760, 590, 'transparent', 'rgba(0,0,0,.9) 48%')}
${titulo(['Antes de', 'começar'], 84, 128)}
${lista([[1, 'ART ou RRT de quem executa a obra'], [2, 'ART ou RRT de cada projeto'], [3, 'Alvará válido e afixado no canteiro'], [4, 'Diário de obra atualizado e assinado']], 'top:966px')}`;

// 3 · fundação: os quatro pontos cabem na mesma foto
const radier = await foto('public/images/img_blog/fundacao-steel-frame/cover.webp', { corte: [118, 0, 1040, 776], w: W, h: 806 });
const fundacao = `${img(radier, 'top:0')}
${marcador(5, ...radier.em(672, 690), [-136, 26])}${marcador(6, ...radier.em(740, 330), [150, 78])}${marcador(7, ...radier.em(988, 212), [-150, -96])}${marcador(8, ...radier.em(388, 372), [96, -110])}
${titulo(['Na fundação'], 826)}
${lista([[5, 'Esquadro conferido antes de concretar'], [6, 'Nível dentro da tolerância do projeto'], [7, 'Esperas de água, esgoto e elétrica no lugar'], [8, 'Ancoragens no tipo e no espaçamento certos']], 'top:972px')}`;

// 4 · a gravação do perfil, ampliada da própria foto. O nome do fornecedor sai da foto e o recorte começa depois dele
const nomeForn = { left: 44, top: 618, width: 88, height: 36 }, original = await sharp(OBRAS + 'obra-carrossel-40.jpeg').rotate().toBuffer();
const semNome = await sharp(original).composite([{ input: await sharp(await sharp(original).extract(nomeForn).toBuffer()).blur(9).toBuffer(), left: nomeForn.left, top: nomeForn.top }]).jpeg({ quality: 95 }).toBuffer();
const perfil = await foto(semNome, { corte: [0, 30, 960, 1200], w: W, h: H, brilho: 0.9 });
const gravada = await foto(semNome, { gira: 10.9, corte: [253, 619, 214, 46], w: 936, h: 200, nitidez: 1.2, contraste: 1.75, brilho: 1.12, satur: 0.2 });
const gravacao = `${img(perfil)}${veu(520, 830, 'transparent', 'rgba(0,0,0,.94) 46%')}
<i class="abs alvo" style="left:42px;top:604px;width:334px;height:116px"></i>
${img(gravada, 'left:72px;top:762px')}<i class="abs alvo" style="left:330px;top:800px;width:198px;height:122px;border-color:#000"></i>
${titulo(['Gravado no aço'], 994, 104)}
${lista([[9, 'Aqui, 0,95 é a espessura em milímetros. Tem que bater com o projeto e com a nota fiscal']], 'top:1116px')}`;

// 5 · estrutura
const estr = await foto(CAPAS + 'checklist-fiscalizar-obra-steel-frame-linkedin.jpg', { w: W, h: H });
const estrutura = `${img(estr)}${veu(640, 710, 'transparent', 'rgba(0,0,0,.95) 46%')}
${marcador(10, 652, 520, [-150, -60])}${marcador(11, 912, 462, [30, 118])}${marcador(12, 757, 332, [92, -112])}${marcador(13, 836, 1050, [120, -92])}
${titulo(['Na estrutura'], 826)}
${lista([[10, 'Montantes no espaçamento do projeto'], [11, 'Fitas em X instaladas e esticadas'], [12, 'Parafusos no tipo e na quantidade certos'], [13, 'Aço separado do concreto onde for pedido']], 'top:972px')}`;

// 6 · fechamento externo: duas fotos lado a lado
const memb = await foto(PAUTAS + 'steel-frame-conforto-termico/scenario-05.webp', { corte: [770, 0, 640, 1024], w: 540, h: 864 });
const peit = await foto(PAUTAS + 'normas-light-steel-frame-brasil/scenario-03.webp', { corte: [420, 0, 640, 1024], w: 540, h: 864 });
const pm = memb.em(972, 640), pj = peit.em(676, 300), pp = peit.em(860, 640);
const externo = `${img(memb, 'left:0;top:0')}${img(peit, 'left:540px;top:0')}
${marcador(14, pm[0], pm[1], [-84, 118])}${marcador(15, pj[0] + 540, pj[1], [-120, -120])}${marcador(16, pp[0] + 540, pp[1], [60, 128])}
${titulo(['Por fora da parede'], 896, 104)}
${lista([[14, 'Membrana sem rasgo e com transpasse'], [15, 'Juntas das placas tratadas'], [16, 'Peitoril com caimento para fora']], 'top:1032px')}`;

// 7 · instalações e isolamento: duas fotos empilhadas
const tubo = await foto(OBRAS + 'obra-carrossel-23.jpeg', { corte: [0, 850, 1200, 468], w: W, h: 421 });
const la = await foto(OBRAS + 'obra-carrossel-29.jpeg', { corte: [0, 560, 1060, 413], w: W, h: 421 });
const pt = tubo.em(684, 1130), pc = tubo.em(473, 948), pl = la.em(230, 716);
const interno = `${img(tubo, 'top:0')}${img(la, 'top:429px')}
${marcador(17, pt[0], pt[1], [118, 60])}${marcador(18, pc[0], pc[1], [-128, 70])}${marcador(19, pl[0], pl[1] + 429, [118, 60])}
${titulo(['Por dentro da parede'], 886, 100)}
${lista([[17, 'Teste de estanqueidade com a parede aberta'], [18, 'Tubos e cabos só pelos furos previstos'], [19, 'Isolante sem vazios na cavidade']], 'top:1022px')}`;

// 8 · área molhada: o texto em cima, a lâmina de água embaixo
const agua = await foto(PAUTAS + 'impermeabilizacao-banheiro-steel-frame/scenario-03.webp', { corte: [262, 0, 1160, 1024], w: W, h: 953 });
const pa = agua.em(1010, 640);
const banheiro = `${img(agua, 'top:397px')}${veu(396, 330, '#000', 'transparent')}${veu(1080, 270, 'transparent', 'rgba(0,0,0,.82)')}
${titulo(['No banheiro'], 84, 128)}
${lista([[20, 'Lâmina de água sobre a impermeabilização, com o ralo tampado, pelo tempo que o projeto pedir. O revestimento vem depois']], 'top:258px').replace('class="lt"', 'class="lt g44"')}
${marcador(20, pa[0], pa[1] + 397, [-170, 104])}`;

// 9 · fecho: os vinte marcadores juntos
const L = 168, V = (936 - 5 * L) / 4;
const cartela = Array.from({ length: 20 }, (_, i) => `<b class="mq" style="left:${72 + (i % 5) * (L + V)}px;top:${84 + Math.floor(i / 5) * (L + V)}px;width:${L}px;height:${L}px;font-size:84px;font-weight:300">${i + 1}</b>`).join('');
const fecho = `${cartela}
${titulo(['Foto e aceite', 'antes de fechar'], 868, 104)}
<p class="txt" style="top:1104px;right:72px">O checklist com o documento de cada ponto está no blog. O link está no texto do post.</p>`;

await exportarPaginas('17-checklist-fiscalizar-obra-steel-frame', {
  w: W, h: H,
  paginas: [capa, documentos, fundacao, gravacao, estrutura, externo, interno, banheiro, fecho].map(html => ({ html })),
  css: '.alvo{border:6px solid #fff}.g44 li{font-size:44px}',
});
