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
  { nome: 'Radier', semanas: 'semana 1', ini: 0, fim: DIAS.radier, passo: 1 },
  { nome: 'Cura do concreto', semanas: 'semanas 1 a 5', ini: DIAS.radier, fim: fimCura, passo: 2 },
  { nome: 'Fabricação dos painéis', semanas: 'semanas 1 a 5', ini: DIAS.radier, fim: fimCura, passo: 2 },
  { nome: 'Montagem e cobertura', semanas: 'semanas 5 a 13', ini: fimCura, fim: fimMontagem, passo: 3 },
  { nome: 'Vedações e instalações', semanas: 'semanas 13 a 16', ini: fimMontagem, fim: fimVedacoes, passo: 4 },
  { nome: 'Acabamento', semanas: 'semanas 16 a 29', ini: fimVedacoes, fim: total, passo: 5 },
];
const pc = d => (d / total) * 100;

const estado = (passo, atual) => {
  if (!atual || passo === atual) return 'agora';
  return passo < atual ? 'antes' : 'depois';
};

/** atual 0: tudo em preto. Senão, o bloco atual em preto, os anteriores em cinza e os próximos em cinza claro. A semana fica na linha da própria etapa. */
const cronograma = atual => `<div class="dir crono">${etapas.map(e => `<div class="etapa ${estado(e.passo, atual)}"><p><span>${e.nome}</span><b>${e.semanas}</b></p>
<div><i style="left:${pc(e.ini)}%;width:${pc(e.fim - e.ini)}%"></i></div></div>`).join('')}
<p class="legenda">Semanas contadas a partir do alvará</p></div>`;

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
.crono{top:130px}.etapa{height:112px}
.etapa p{display:flex;justify-content:space-between;align-items:baseline;font-size:38px;font-weight:500;letter-spacing:-.03em}
.etapa b{font-size:34px;font-weight:600;letter-spacing:-.02em}
.etapa div{position:relative;height:18px;margin-top:12px;background:#E9E6DD}
.etapa i{position:absolute;top:0;bottom:0;min-width:18px;background:#000}
.antes p{color:#666}.antes i{background:#8C8C8C}.depois p{color:#77746C}.depois i{background:#C9C5B9}
.legenda{margin-top:0;font-size:28px;font-weight:500;color:#666;letter-spacing:-.01em}
.perguntas{top:130px;list-style:none;padding:0}
.perguntas li{font-size:43px;line-height:1.25;font-weight:500;letter-spacing:-.035em;padding-bottom:46px;margin-bottom:46px;border-bottom:2px solid #D9D6CC}`;

await exportarCarrossel('03-cronograma-obra-steel-frame', slides, css);
