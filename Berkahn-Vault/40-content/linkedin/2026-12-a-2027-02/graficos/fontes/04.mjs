import { exportar } from './base.mjs';
const dados = [['Termoacústica', 277.05], ['Cerâmica', 262.85], ['Aço simples', 128.88]];
const maior = Math.max(...dados.map(d => d[1]));
await exportar('04-telhado-steel-frame-tipos-custo-m2', {
  titulo: ['Quanto custa', 'o telhado por m²'],
  subtitulo: 'Estrutura e telha, em São Paulo',
  fonteDados: 'SINAPI/Caixa, jul/2026. Por m² inclinado, desonerado, sem BDI.',
  css: `.lin{height:190px}.topo{display:flex;justify-content:space-between;align-items:baseline}
.nome{font-size:42px;font-weight:500;letter-spacing:-.025em}
.val{font-size:68px;font-weight:600;letter-spacing:-.045em;font-variant-numeric:tabular-nums}.val small{font-size:34px;font-weight:500;letter-spacing:-.02em;margin-right:10px;color:#666}
.trilho{position:relative;margin-top:14px;height:18px}.trilho:before{content:"";position:absolute;left:0;top:8px;height:2px;width:100%;background:#D9D6CC;transform-origin:left;transform:scaleX(var(--t,1))}
.barra{position:absolute;inset:0;background:#000;transform-origin:left}`,
  corpo: dados.map(([n, v], i) => `<div class="abs lin" style="top:${420 + i * 196}px" data-v="${v}" data-f="${v / maior}">
<div class="topo"><span class="nome">${n}</span><span class="val"><small>R$</small><b style="font-weight:inherit">${v}</b></span></div><div class="trilho"><div class="barra"></div></div></div>`).join(''),
  seek: `(t,k)=>{todos('.lin').forEach((e,i)=>{
    const u=t-i*.3, entra=sai(u/.6), g=sai((u-.1)/1.4)*k;
    const nome=e.querySelector('.nome'), val=e.querySelector('.val');
    nome.style.opacity=k<1?1:entra; nome.style.transform='translateY('+(k<1?0:(1-entra)*18)+'px)';
    e.querySelector('.trilho').style.setProperty('--t',k<1?1:entra);
    e.querySelector('.barra').style.transform='scaleX('+e.dataset.f*g+')';
    val.style.opacity=clamp(g*5); e.querySelector('b').textContent=num(e.dataset.v*g);
  });const f=k<1?1:sai((t-1.3)/.8);todos('.fonte').forEach(e=>e.style.opacity=f)}`,
}, 2.3);
