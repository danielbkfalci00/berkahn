import { exportar } from './base.mjs';
const linhas = [
  ['2010 a 2022', 'Diretriz SINAT 003', 'avaliação por fabricante, com DATec', true],
  ['maio de 2022', 'NBR 16970, parte 1', 'desempenho da edificação'],
  ['', 'Parte 2', 'projeto estrutural'],
  ['', 'Parte 3', 'interfaces com os outros sistemas'],
  ['depois', 'Caixa', 'passa a tratar o sistema como convencional'],
];
await exportar('27-normas-light-steel-frame-brasil', {
  titulo: ['A norma', 'do Light', 'Steel Frame'],
  subtitulo: 'ABNT NBR 16970, para<br>casas de até dois<br>pavimentos',
  fonteDados: 'ABNT NBR 16970, partes 1 a 3, de 25/05/2022. Diretriz SINAT nº 003, rev. 02.<br>Classificação da Caixa segundo a ABCEM.',
  fonteLonga: true,
  css: `.tempo{top:112px;list-style:none;padding:0}.tempo li{display:grid;grid-template-columns:230px 1fr;padding:14px 0 16px;border-bottom:2px solid #D9D6CC}
.tempo small{font-size:27px;font-weight:600;color:#666;letter-spacing:-.01em;padding-top:8px}.tempo b{display:block;font-size:38px;font-weight:600;letter-spacing:-.04em;line-height:1.1}
.tempo em{display:block;font-style:normal;font-size:27px;font-weight:500;color:#666;margin-top:6px}.tempo li.antes b{color:#8F8C84}`,
  corpo: `<ol class="dir tempo">${linhas.map(([q, n, d, a]) => `<li class="${a ? 'antes' : ''}"><small>${q}</small><div><b>${n}</b><em>${d}</em></div></li>`).join('')}</ol>`,
  seek: `(t,k)=>{todos('.tempo li').forEach((e,i)=>{const g=sai((t-i*.22)/.6);e.style.opacity=g*k;e.style.transform='translateY('+(1-g)*18+'px)'});
    todos('.fonte').forEach(e=>e.style.opacity=sai((t-1.3)/.8)*k)}`,
}, 2.2);
