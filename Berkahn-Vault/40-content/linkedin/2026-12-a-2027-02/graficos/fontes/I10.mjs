import { exportarCarrossel } from './carrossel.mjs';

// Fases do fluxo de lib/etapas-obra-data.ts (página /etapas-da-obra). A faixa mostra só que a precisão cresce, sem número.
const etapas = [
  { nome: 'Estimado', base: 'com o anteprojeto de arquitetura', largura: 100,
    sub: 'Mostra se a casa cabe<br>no investimento planejado,<br>antes de detalhar o projeto' },
  { nome: 'Preliminar', base: 'com os projetos preliminares de arquitetura, estrutura e instalações', largura: 58,
    sub: 'A estrutura e as instalações<br>entram na conta, e a faixa<br>de preço fica mais estreita' },
  { nome: 'Analítico', base: 'com os projetos executivos compatibilizados', largura: 22,
    sub: 'Item por item, com o<br>escopo fechado. É o<br>orçamento do contrato' },
];

// atual: null destaca tudo; 0 a 2, uma etapa; 'papel', as três etapas antes da obra.
const estado = (i, atual) => (atual === null || atual === 'papel' || i === atual ? 'agora' : i < atual ? 'antes' : 'depois');
const lista = atual => `<ol class="dir fases">${etapas.map((e, i) => `<li class="${estado(i, atual)}"><b>${i + 1}</b>
<div><span>Orçamento ${e.nome.toLowerCase()}</span><em>${e.base}</em><i style="width:${e.largura}%"></i></div></li>`).join('')}
<li class="obra ${atual === null ? 'agora' : 'depois'}"><b></b><div><span>Obra</span><em>começa depois das três etapas</em></div></li></ol>`;

const slides = [
  { titulo: ['Quanto vai', 'custar a casa'], sub: 'O preço fica mais preciso<br>a cada etapa do projeto,<br>antes de a obra começar', direita: lista(null) },
  ...etapas.map((e, i) => ({ titulo: [`${i + 1}. ${e.nome}`], sub: e.sub, direita: lista(i) })),
  { titulo: ['Mudar', 'no papel'], sub: 'Em cada etapa o cliente<br>ajusta projeto e acabamento,<br>onde mudar custa menos<br>do que no canteiro', direita: lista('papel') },
  { titulo: ['O fluxo', 'completo', 'no site'], sub: 'berkahn.com.br,<br>página Etapas da obra', direita: lista(null),
    fonte: 'Fluxo de seis fases publicado em berkahn.com.br/etapas-da-obra.<br>A faixa é ilustrativa: mostra que a precisão cresce, sem percentual.' },
];

const css = `
.fases{top:118px;list-style:none;padding:0}
.fases li{display:grid;grid-template-columns:86px 1fr;padding:22px 0 26px;border-bottom:2px solid #D9D6CC}
.fases b{font-size:54px;font-weight:600;letter-spacing:-.04em;line-height:1}
.fases span{display:block;font-size:42px;font-weight:600;letter-spacing:-.035em;line-height:1.05}
.fases em{display:block;font-style:normal;font-size:26px;font-weight:500;color:#666;margin-top:6px}
.fases i{display:block;height:16px;margin:18px auto 0 0;background:#000}
.fases .antes,.fases .depois{color:#A8A59C}.fases .antes em,.fases .depois em{color:#B8B5AC}.fases .antes i,.fases .depois i{background:#D9D6CC}`;

await exportarCarrossel('I10-preco-em-tres-etapas', slides, css);
