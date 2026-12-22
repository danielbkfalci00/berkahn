import { exportarCarrossel } from './carrossel.mjs';

// Números do draft custo-steel-frame-m2-2026-edicao-2027: Índice Arquitecasa Steel Frame e de alvenaria,
// Sudeste, novembro de 2026 (publicados em 14/12/2026). Conferir a edição de dezembro na véspera.
const padroes = [
  { nome: 'Popular', valor: 3240.73 },
  { nome: 'Médio', valor: 4587.70 },
  { nome: 'Alto', valor: 6290.00 },
];
const real = v => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const barras = (itens, foco = null) => `<ol class="dir barras">${itens.map((p, i) => `<li class="${foco === null || foco.includes(i) ? 'agora' : 'depois'}">
<span>${p.nome}</span><i style="width:${(p.valor / 6290) * 100}%"></i><b>${real(p.valor)}<small>/m²</small></b></li>`).join('')}</ol>`;

const entra = ['Kit de Steel Frame', 'Frete até a região', 'Montagem', 'Parte feita como na alvenaria'];
const fora = ['Projeto', 'Gerenciamento de obra', 'Terreno, taxas e ligações', 'Muro, piscina e paisagismo'];
const escopo = `<div class="dir escopo"><h3>Entra no índice</h3><ul>${entra.map(x => `<li>${x}</li>`).join('')}</ul>
<h3 class="fora">Fica fora</h3><ul class="fora">${fora.map(x => `<li>${x}</li>`).join('')}</ul></div>`;

const conta = (area, padrao, m2, total, nota) => `<div class="dir conta"><p class="calc">${area} m² × ${real(m2)}</p>
<p class="total">${total}</p><p class="nota">${nota}</p></div>`;

const slides = [
  { titulo: ['Custo por m²', 'em 2027'], sub: 'Light Steel Frame<br>no Sudeste, Índice<br>Arquitecasa de<br>novembro de 2026', direita: barras(padroes) },
  { titulo: ['Mesma', 'estrutura'], sub: 'De um padrão para<br>outro muda o acabamento:<br>revestimentos, esquadrias,<br>louças e metais', direita: barras(padroes, [1, 2]) },
  { titulo: ['O que', 'o valor cobre'], sub: 'O índice não publica<br>percentual para o que<br>fica fora. Cada parcela<br>pede orçamento próprio', direita: escopo },
  { titulo: ['Casa de', '150 m²'], sub: 'Padrão médio,<br>só a produção', direita: conta(150, 'médio', 4587.70, 'R$ 688.155', 'sem projeto, gerenciamento e terreno') },
  { titulo: ['Casa de', '300 m²'], sub: 'Padrão alto,<br>só a produção', direita: conta(300, 'alto', 6290, 'R$ 1.887.000', 'no padrão médio seriam R$ 510.690 a menos') },
  { titulo: ['E a', 'alvenaria'], sub: 'Mesma fonte, casas de<br>referência diferentes:<br>177 m² no Steel Frame,<br>térrea de 100 m²<br>na alvenaria',
    direita: barras([{ nome: 'Light Steel Frame, médio', valor: 4587.70 }, { nome: 'Alvenaria, médio', valor: 3740.74 }]) + '<p class="dir dif">22,6% acima, dentro dos 18,1% a 49,5%<br>dos três estudos brasileiros</p>' },
  { titulo: ['Conta', 'completa', 'no blog'], sub: 'O link está no texto do post', direita: barras(padroes),
    fonte: 'Índice Arquitecasa Steel Frame e de alvenaria, Sudeste, novembro de 2026,<br>publicados em 14/12/2026. Estimativa de mercado, não orçamento.' },
];

const css = `
.barras{top:150px;list-style:none;padding:0}
.barras li{padding:26px 0 30px;border-bottom:2px solid #D9D6CC}
.barras span{display:block;font-size:34px;font-weight:600;letter-spacing:-.03em;margin-bottom:16px}
.barras i{display:block;height:44px;background:#000}
.barras b{display:block;font-size:58px;font-weight:600;letter-spacing:-.045em;margin-top:14px;line-height:1}
.barras small{font-size:30px;font-weight:500;color:#666;margin-left:6px}
.barras .depois{color:#A8A59C}.barras .depois i{background:#D9D6CC}.barras .depois small{color:#B8B5AC}
.escopo{top:130px}.escopo h3{font-size:30px;font-weight:600;color:#666;letter-spacing:-.01em;margin-bottom:10px}
.escopo ul{list-style:none;padding:0;margin-bottom:46px}
.escopo li{font-size:44px;font-weight:600;letter-spacing:-.035em;padding:12px 0;border-bottom:2px solid #D9D6CC}
.escopo .fora li{color:#A8A59C}
.conta{top:250px}.calc{font-size:40px;font-weight:500;color:#4D4D4D;letter-spacing:-.02em}
.total{font-size:150px;font-weight:600;letter-spacing:-.06em;line-height:1.1;margin:18px 0 24px}
.nota{font-size:34px;font-weight:500;color:#666;letter-spacing:-.02em}
.dif{top:640px;font-size:34px;line-height:1.35;font-weight:500;color:#4D4D4D;letter-spacing:-.02em}`;

await exportarCarrossel('32-custo-steel-frame-m2-2027', slides, css);
