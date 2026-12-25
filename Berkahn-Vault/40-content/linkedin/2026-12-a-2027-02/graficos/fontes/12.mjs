// Light Steel Frame e alvenaria em 10 anos. Post de 22/01/2027. Estimativa da Berkahn; as premissas estão no artigo e esperam aprovação do Bruno.
// Escala de R$ 1,2 milhão; energia de 6.000 kWh/ano na alvenaria e 4.620 no LSF (23% a menos, simulação do ENCAC), R$ 1,00/kWh com alta de 6% ao ano; manutenção de 0,5% ao ano.
// Ideia: a diferença é um fardo de perfis e cada perfil vale R$ 1 mil. A cada ano saem os que a energia e a manutenção pagaram.
import { cx, frio, neutro, perfil, produzir, quente, refletor, texturas } from './acervo3d.mjs';
import { tituloVivo } from './video.mjs';

const ALV = [1250000, 1262250, 1274860, 1287852, 1301248, 1315073, 1329352, 1344113, 1359385, 1375198, 1391585], LSF = [1325000, 1336245, 1347767, 1359583, 1371711, 1384168, 1396976, 1410155, 1423726, 1437715, 1452145];
const DIF = LSF.map((v, i) => Math.round((v - ALV[i]) / 1000)), N = DIF[0], FILA = 10, INI = 0.9, ANO = 0.44; // DIF em R$ mil, um perfil por mil
const PX = 0.955, PZ = 0.43, COMP = 9.5, X0 = -FILA * PX / 2; // unidade: 10 cm; perfil de 90 x 40 mm deitado

// quando cada perfil sai: os de cima, da direita para a esquerda
const saiEm = Array.from({ length: N }, (_, k) => { const ordem = N - 1 - k; const ano = DIF.findIndex(d => N - d > ordem); return ano < 0 ? Infinity : INI + (ano - 1) * ANO + (ordem - (N - DIF[ano - 1])) * 0.1; });
const materiais = {
  aco: { cor: [1.0, 1.03, 1.07], textura: 'aco', escala: 2.6, aspero: 0.27, reflexo: 0.27 }, chao: { cor: [0.022, 0.022, 0.023], aspero: 0.2, reflexo: 0.045 }, madeira: { cor: [0.8, 0.74, 0.68], textura: 'carvalho', escala: 4, aspero: 0.6, bisel: 0.03 },
};
const camera = { olho: [3.6, -17.5, 6.4], alvo: [0.16, 0, 1.2], abre: 40.5, lente: 0.05, desvio: [0, 0.125] };
const cena = f => {
  const s = f / 30, caixas = [cx([-60, -60, -1], [60, 60, -0.32], 'chao'), cx([-5.0, 0.7, -0.32], [5.0, 1.5, 0], 'madeira', { gira: 0 }), cx([-5.0, 6.6, -0.32], [5.0, 7.4, 0], 'madeira')];
  for (let k = 0; k < N; k++) {
    const lin = Math.floor(k / FILA), col = k % FILA, t = s - saiEm[k];
    if (t > 0.75) continue;
    const u = Math.max(0, t), dx = u > 0 ? 30 * u * u * u + 2.2 * u * u : 0, dz = u > 0 ? 0.9 * Math.min(1, u / 0.18) * 0.32 : 0, torto = ((k * 7) % 5 - 2) * 0.03;
    caixas.push(...perfil({ em: [X0 + col * PX + dx, torto, 0.004 + lin * PZ + dz], comp: COMP, alma: 0.9, mesa: 0.4, enr: 0.13, e: 0.032, extra: { uv: (k * 0.37) % 1 } }));
  }
  return { texturas: texturas('aco', 'carvalho'), materiais, caixas, camera, luzes: [refletor([-7, -15, 7], [-0.5, 0, 1.2], 6, 4, neutro(46)), refletor([10, 5, 10], [1, 3, 1.6], 3.4, 6, frio(30)), refletor([7, -14, 1.6], [0.5, 0, 1.4], 2, 4, quente(16))], ceu: [[0.02, 0.02, 0.022], [0.06, 0.064, 0.072]], fundo: [0, 0, 0], exposicao: 1.1, contraste: 1.06, teto: 6 };
};

await produzir({
  nome: '12-steel-frame-vs-alvenaria', dur: 8.2, filme: { cena, amostras: 84, sub: 6 },
  html: `${tituloVivo(['Quanto a mais custa', 'em Light Steel Frame'], 78, 104)}<p class="txt" style="top:324px">Casa de 250 m², comparada com alvenaria.<br>Cada perfil vale R$ 1 mil.</p>
<p class="abs valor" data-t><small>R$</small><span id="v">${DIF[10]}</span> mil</p><p class="txt" id="q" style="top:1078px"></p><p class="txt fonte" style="top:1172px">Estimativa da Berkahn. Premissas no artigo.</p>`,
  css: `.valor{left:66px;top:926px;font-size:148px;font-weight:300;letter-spacing:-.06em;line-height:1;white-space:nowrap}.valor small{font-size:58px;letter-spacing:-.03em;margin-right:16px}.fonte{font-size:34px;color:#a3a09a}`,
  seek: `s=>{const D=${JSON.stringify(DIF)},a=Math.min(10,Math.max(0,Math.floor((s-${INI})/${ANO})+1));um('#v').textContent=D[a];um('#q').textContent=a?'depois de '+a+(a>1?' anos':' ano')+' de energia e manutenção':'com a obra pronta'}`,
});
