// Cláusulas do artigo contrato-obra-art-rrt-cronograma (publicado). Exemplo de redação, não é parecer jurídico.
// Ideia: o carrossel é o contrato fotografado de perto, com a lacuna que precisa estar preenchida circulada a caneta.
// As fotos saem de 09-cena.mjs e ficam em maquetes/. A composição alterna: papel em cima ou mesa preta em cima.
import { exportarPaginas, foto, img, titulo } from './paginas.mjs';

const W = 1080, H = 1350, MAQ = 'Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos/fontes/maquetes/';
const cheia = async nome => img(await foto(`${MAQ}09-${nome}.jpg`, { w: W, h: H, satur: 1, contraste: 1.02 }), 'left:0;top:0');

/** Papel em cima, texto embaixo sobre a folha em branco. Ou mesa em cima, texto branco, e o papel embaixo. */
const clausula = async (nome, onde, n, chamada, texto) => {
  const topo = onde === 'mesa' ? 84 : 812, recuo = n ? 104 : 0;
  return { fundo: 'branco', classe: onde, html: `${await cheia(nome)}${n ? `<b class="mq num" style="top:${topo + 12}px">${n}</b>` : ''}
${titulo([chamada], topo, 92, `left:${72 + recuo}px`)}<p class="txt" style="top:${topo + 132}px;right:72px;font-size:41px">${texto}</p>` };
};

const paginas = [
  { html: `${await cheia('capa')}${titulo(['Seis lacunas que', 'o contrato da obra', 'não pode ter'], 846, 114)}` },
  await clausula('art', 'papel', 1, 'Quem responde', 'Um número para cada projeto e um para a execução. Dá para conferir no site do CREA. Se for arquiteto, o documento é o RRT, no site do CAU.'),
  await clausula('etapa', 'mesa', 2, 'Quando se paga', 'Cada parcela presa a uma etapa: fundação concluída, estrutura montada, fechamento externo, instalações testadas. Parcela só com data deixa o risco com o dono.'),
  await clausula('indice', 'papel', 3, 'Como corrige', 'Índice com nome, data-base e o saldo sobre o qual incide. O mais usado na construção é o INCC, calculado pela FGV.'),
  await clausula('aditivo', 'mesa', 4, 'Se o projeto mudar', 'Código Civil, art. 619. Sem pedido escrito do dono, o acréscimo não é devido, a menos que ele acompanhasse a obra e nunca tenha protestado.'),
  await clausula('garantia', 'papel', 5, 'Garantia', 'Essa a lei já preencheu. Pelo art. 618 do Código Civil, o prazo não pode ser menor, e cláusula que reduza não tem efeito.'),
  await clausula('rescisao', 'mesa', 6, 'Se a obra parar', 'Código Civil, art. 623. O dono pode suspender a obra pagando o que foi feito e uma indenização razoável. O contrato diz como se mede.'),
  await clausula('lsf', 'papel', '', 'No Light Steel Frame', 'A estrutura é calculada para aquela casa. A ART do cálculo e a da montagem aparecem separadas, e o fornecedor dos perfis tem nome.'),
  { fundo: 'branco', classe: 'mesa', html: `${await cheia('lista')}${titulo(['Para levar', 'na reunião'], 84, 128)}` },
  { fundo: 'branco', classe: 'papel', html: `${await cheia('assina')}${titulo(['Sem lacuna,', 'dá para assinar'], 760, 108)}
<p class="txt" style="top:1012px;right:72px">A base legal de cada cláusula está no blog. O link está no texto do post. Mostre o contrato ao seu advogado antes de assinar.</p>` },
];

await exportarPaginas('09-contrato-obra-art-rrt-cronograma', {
  w: W, h: H, paginas,
  css: `.num{left:72px;width:78px;height:78px;font-size:42px}.mesa .tit,.mesa .txt{color:#fff}.mesa .mq{background:#fff;color:#000}`,
});
