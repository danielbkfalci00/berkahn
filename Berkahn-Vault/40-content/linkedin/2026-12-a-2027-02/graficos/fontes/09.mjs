import { readFileSync } from 'node:fs';
import { exportarCarrossel } from './carrossel.mjs';

// Tabela do artigo contrato-obra-art-rrt-cronograma (publicado). Não é parecer jurídico.
const clausulas = [
  { nome: 'ART ou RRT', base: 'Lei 6.496/1977 e Lei 12.378/2010, art. 45',
    sub: 'Número de cada projeto<br>e da execução, conferido<br>no CREA ou no CAU antes<br>da primeira parcela' },
  { nome: 'Cronograma', base: 'Boa prática de contratação',
    sub: 'Cada parcela paga uma<br>etapa medida, com o valor<br>escrito no contrato' },
  { nome: 'Reajuste', base: 'Negociação entre as partes',
    sub: 'Índice nomeado, como o<br>INCC, com data-base<br>e periodicidade' },
  { nome: 'Aditivos', base: 'Código Civil, art. 619',
    sub: 'Mudança de projeto só<br>vira aditivo com instrução<br>escrita do dono da obra' },
  { nome: 'Garantia', base: 'Código Civil, art. 618',
    sub: 'Cinco anos pela solidez<br>e pela segurança da obra,<br>sem redução no contrato' },
  { nome: 'Rescisão', base: 'Código Civil, art. 623',
    sub: 'Como se paga o que já<br>foi feito se a obra parar<br>no meio do caminho' },
];

const estado = (i, atual) => (atual === null || i === atual ? 'agora' : i < atual ? 'antes' : 'depois');
const lista = atual => `<ol class="dir lista">${clausulas.map((c, i) => `<li class="${estado(i, atual)}">
<b>${i + 1}</b><span>${c.nome}</span><em>${c.base}</em></li>`).join('')}</ol>`;

const capa = readFileSync('Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/capas/contrato-obra-art-rrt-cronograma-linkedin.jpg', 'base64');

const slides = [
  { titulo: ['Antes de', 'assinar o', 'contrato'], sub: 'Seis cláusulas que<br>protegem o dono da obra',
    direita: `<img class="foto" src="data:image/jpeg;base64,${capa}">` },
  { titulo: ['Seis', 'cláusulas'], sub: 'O que exigir em cada uma<br>e de onde vem a regra', direita: lista(null) },
  ...clausulas.map((c, i) => ({ titulo: [c.nome], sub: c.sub, direita: lista(i) })),
  { titulo: ['No Light', 'Steel', 'Frame'], sub: 'O cálculo é feito para<br>aquele terreno e aquela<br>planta. A ART do cálculo<br>e a da montagem aparecem<br>separadas, cada uma com<br>o seu responsável',
    direita: lista(0) },
  { titulo: ['Tabela', 'completa', 'no blog'], sub: 'O link está no texto do post', direita: lista(null),
    fonte: 'Fontes: Lei 6.496/1977; Lei 12.378/2010; Código Civil,<br>arts. 618, 619 e 623. Não é parecer jurídico.' },
];

const css = `
.foto{position:absolute;right:0;top:0;width:1040px;height:1080px;object-fit:cover}
.lista{top:118px;list-style:none;padding:0}
.lista li{display:grid;grid-template-columns:86px 1fr;row-gap:4px;padding:20px 0 22px;border-bottom:2px solid #D9D6CC}
.lista b{grid-row:span 2;font-size:54px;font-weight:600;letter-spacing:-.04em;line-height:1}
.lista span{font-size:40px;font-weight:600;letter-spacing:-.035em;line-height:1.05}
.lista em{font-style:normal;font-size:25px;font-weight:500;color:#666;letter-spacing:-.01em}
.lista .antes,.lista .depois{color:#A8A59C}.lista .antes em,.lista .depois em{color:#B8B5AC}`;

await exportarCarrossel('09-contrato-obra-art-rrt-cronograma', slides, css);
