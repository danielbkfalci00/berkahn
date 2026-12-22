import { readFileSync } from 'node:fs';
import { exportarCarrossel } from './carrossel.mjs';

// Tabela do rascunho checklist-fiscalizar-obra-steel-frame (publicar em 25/01, antes do post de 10/02).
const etapas = [
  { nome: 'Documentação', pontos: [
    ['ART ou RRT de execução antes do início', 'CREA ou CAU'],
    ['ART ou RRT dos projetos estrutural, elétrico e hidráulico', 'contrato'],
    ['Alvará válido e afixado no canteiro', 'prefeitura'],
    ['Diário de obra atualizado e assinado', 'contrato']] },
  { nome: 'Fundação', pontos: [
    ['Locação e esquadro antes da concretagem', 'projeto de fundação'],
    ['Nível do radier dentro da tolerância', 'projeto estrutural'],
    ['Esperas de hidráulica e elétrica no lugar', 'projetos de instalações'],
    ['Ancoragens com tipo, posição e espaçamento', 'projeto estrutural']] },
  { nome: 'Estrutura', pontos: [
    ['Etiqueta dos perfis com espessura e revestimento', 'projeto e nota fiscal'],
    ['Montantes no espaçamento e alinhados', 'projeto estrutural'],
    ['Contraventamentos instalados e tensionados', 'projeto estrutural'],
    ['Parafusos no tipo e na quantidade das ligações', 'detalhes de ligação'],
    ['Aço separado do concreto onde o projeto pedir', 'projeto estrutural']] },
  { nome: 'Fechamento', pontos: [
    ['Membrana contínua, com transpasse e sem rasgos', 'fabricante'],
    ['Juntas das placas tratadas e fixação no padrão', 'ficha técnica'],
    ['Peitoris, rufos e vergas com caimento para fora', 'projeto executivo']] },
  { nome: 'Instalações', pontos: [
    ['Teste de estanqueidade antes de fechar a parede', 'projeto hidráulico'],
    ['Furos com proteção, sem corte fora do previsto', 'projeto estrutural'],
    ['Isolamento preenchendo a cavidade sem vazios', 'projeto de desempenho']] },
  { nome: 'Acabamento', pontos: [
    ['Área molhada testada com lâmina de água antes do revestimento', 'projeto de impermeabilização']] },
];

let n = 0;
for (const e of etapas) { e.ini = n + 1; n += e.pontos.length; e.fim = n; }
const faixa = e => (e.ini === e.fim ? `${e.ini}` : `${e.ini} a ${e.fim}`);

const resumo = () => `<ol class="dir etapas">${etapas.map(e => `<li><b>${faixa(e)}</b><span>${e.nome}</span></li>`).join('')}</ol>`;
const pontos = e => `<ol class="dir pontos">${e.pontos.map(([o, c], i) => `<li><b>${e.ini + i}</b>
<span>${o}</span><em>compare com: ${c}</em></li>`).join('')}</ol>`;

const capa = readFileSync('Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/capas/checklist-fiscalizar-obra-steel-frame-linkedin.jpg', 'base64');

const slides = [
  { titulo: ['20 pontos', 'para conferir', 'na obra'], sub: 'Light Steel Frame, sem<br>precisar ser engenheiro',
    direita: `<img class="foto" src="data:image/jpeg;base64,${capa}">` },
  { titulo: ['Antes de', 'fechar'], sub: 'Depois que as placas<br>fecham, a estrutura só<br>volta a ser vista com<br>demolição', direita: resumo() },
  ...etapas.map(e => ({ titulo: [e.nome], sub: `${e.ini === e.fim ? 'Ponto' : 'Pontos'} ${faixa(e)}.<br>${e.ini === e.fim ? 'Comparado' : 'Cada um é comparado'}<br>com um documento`,
    direita: pontos(e), classe: e.nome.length > 11 ? 'longo' : '' })),
  { titulo: ['Foto e', 'aceite'], sub: 'Nenhuma etapa fecha sem<br>foto e sem o aceite do<br>responsável técnico no<br>diário de obra', direita: resumo() },
  { titulo: ['Checklist', 'completo', 'no blog'], sub: 'O link está no texto do post', direita: resumo(),
    fonte: 'Fontes: Lei 6.496/1977; ABNT NBR 16970:2022;<br>projetos e especificações da própria obra.' },
];

const css = `
.foto{position:absolute;right:0;top:0;width:1040px;height:1080px;object-fit:cover}
.etapas,.pontos{top:118px;list-style:none;padding:0}
.etapas li{display:grid;grid-template-columns:200px 1fr;align-items:baseline;padding:24px 0;border-bottom:2px solid #D9D6CC}
.etapas b{font-size:40px;font-weight:600;letter-spacing:-.03em;color:#666}
.etapas span{font-size:46px;font-weight:600;letter-spacing:-.04em}
.pontos li{display:grid;grid-template-columns:86px 1fr;row-gap:6px;padding:22px 0 24px;border-bottom:2px solid #D9D6CC}
.pontos b{grid-row:span 2;font-size:48px;font-weight:600;letter-spacing:-.04em;line-height:1}
.pontos span{font-size:36px;font-weight:600;letter-spacing:-.03em;line-height:1.15}
.longo h2{font-size:94px}
.pontos em{font-style:normal;font-size:25px;font-weight:500;color:#666;letter-spacing:-.01em}`;

await exportarCarrossel('17-checklist-fiscalizar-obra-steel-frame', slides, css);
