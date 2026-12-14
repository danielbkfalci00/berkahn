import { readFileSync } from 'node:fs';
import { exportarCarrossel } from './carrossel.mjs';

// Faixa máxima por etapa, em dias (Espaço Smart, 26/05/2026). Soma: 203 dias = 29 semanas.
const DIAS = { radier: 3, cura: 30, montagem: 60, vedacoes: 20, acabamento: 90 };
const total = Object.values(DIAS).reduce((a, b) => a + b);
const fimCura = DIAS.radier + DIAS.cura;
const fimMontagem = fimCura + DIAS.montagem;
const fimVedacoes = fimMontagem + DIAS.vedacoes;

// passo: bloco do carrossel em que a etapa entra
const etapas = [
  { nome: 'Radier', ini: 0, fim: DIAS.radier, passo: 1 },
  { nome: 'Cura do concreto', ini: DIAS.radier, fim: fimCura, passo: 2 },
  { nome: 'Fabricação dos painéis', ini: DIAS.radier, fim: fimCura, passo: 2 },
  { nome: 'Montagem e cobertura', ini: fimCura, fim: fimMontagem, passo: 3 },
  { nome: 'Vedações e instalações', ini: fimMontagem, fim: fimVedacoes, passo: 4 },
  { nome: 'Acabamento', ini: fimVedacoes, fim: total, passo: 5 },
];
const marcos = [[1, DIAS.radier], [5, fimCura], [13, fimMontagem], [16, fimVedacoes], [29, total]];
const pc = d => (d / total) * 100;

const estado = (passo, atual) => {
  if (!atual || passo === atual) return 'agora';
  return passo < atual ? 'antes' : 'depois';
};

/** atual 0: tudo em preto. Senão, o bloco atual em preto, os anteriores em cinza e os próximos só na linha. */
const cronograma = atual => `<div class="dir crono">${etapas.map(e => `<div class="etapa ${estado(e.passo, atual)}"><span>${e.nome}</span>
<div><i style="left:${pc(e.ini)}%;width:${pc(e.fim - e.ini)}%"></i></div></div>`).join('')}
<div class="eixo">${marcos.map(([s, d]) => `<b style="left:${pc(d)}%">${s}</b>`).join('')}</div>
<p class="legenda">semanas depois do alvará</p></div>`;

const capa = readFileSync('Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/capas/03-carrossel-capa.jpg', 'base64');
const perguntas = [
  'O prazo conta antes ou depois do alvará?',
  'Quem libera a montagem, e por qual critério?',
  'Os painéis são fabricados durante a cura?',
  'Quantas semanas ficam para o acabamento?',
];

const slides = [
  { titulo: ['Quanto tempo', 'leva uma casa', 'de 250 m²'], sub: 'Light Steel Frame, semana<br>a semana, depois do alvará',
    direita: `<img class="foto" src="data:image/jpeg;base64,${capa}">` },
  { titulo: ['De 21 a 29', 'semanas'], sub: 'A estrutura sobe rápido.<br>A casa pronta leva mais', direita: cronograma(0),
    fonte: 'Estimativa para 250 m², sem medição de obra. O gráfico mostra<br>o prazo maior, com as faixas da Espaço Smart (26/05/2026).' },
  { titulo: ['Semana 1'], sub: 'Radier concretado.<br>Daqui em diante, o concreto<br>tem o próprio tempo, em<br>qualquer sistema', direita: cronograma(1) },
  { titulo: ['Semanas', '1 a 5'], sub: 'Enquanto o concreto cura,<br>os painéis são fabricados.<br>A espera vira trabalho', direita: cronograma(2),
    fonte: 'Quem libera a montagem é o projeto estrutural,<br>pela resistência do concreto (NBR 14931:2023).' },
  { titulo: ['Semanas', '5 a 13'], sub: 'Estrutura, cobertura e<br>fechamento externo.<br>É aqui que o sistema<br>ganha tempo', direita: cronograma(3) },
  { titulo: ['Semanas', '13 a 16'], sub: 'Vedações, elétrica<br>e hidráulica', direita: cronograma(4) },
  { titulo: ['Semanas', '16 a 29'], sub: 'O acabamento leva o mesmo<br>que na alvenaria e cresce<br>com a área da casa', direita: cronograma(5) },
  { titulo: ['Pergunte', 'antes de', 'assinar'], sub: 'Vale para qualquer proposta',
    direita: `<ol class="dir perguntas">${perguntas.map(q => `<li>${q}</li>`).join('')}</ol>` },
  { titulo: ['Cronograma', 'completo', 'no blog'], sub: 'O link está no texto do post', direita: cronograma(0),
    fonte: 'Fontes: Espaço Smart, cronograma de obra em steel framing<br>(26/05/2026); ABNT NBR 14931:2023.' },
];

const css = `
.foto{position:absolute;right:0;top:0;width:1040px;height:1080px;object-fit:cover}
.crono{top:130px}.etapa{height:106px}.etapa span{font-size:38px;font-weight:500;letter-spacing:-.03em}
.etapa div{position:relative;height:20px;margin-top:8px}
.etapa div:before{content:"";position:absolute;left:0;right:0;top:9px;height:2px;background:#D9D6CC}
.etapa i{position:absolute;top:0;bottom:0;background:#000}
.antes span{color:#666}.antes i{background:#8C8C8C}.depois span{color:#8F8C84}.depois i{display:none}
.eixo{position:relative;height:44px;margin-top:12px}
.eixo b{position:absolute;transform:translateX(-50%);font-size:32px;font-weight:600;letter-spacing:-.03em}
.eixo b:last-child{transform:translateX(-100%)}
.legenda{font-size:27px;font-weight:500;color:#666;letter-spacing:-.01em}
.perguntas{top:130px;list-style:none;padding:0}
.perguntas li{font-size:43px;line-height:1.25;font-weight:500;letter-spacing:-.035em;padding-bottom:46px;margin-bottom:46px;border-bottom:2px solid #D9D6CC}`;

await exportarCarrossel('03-cronograma-obra-steel-frame', slides, css);
