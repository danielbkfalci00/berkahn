// Molde antigo, usado só pelo vídeo 04 (18/12/2026). Vídeo novo usa acervo3d.mjs.
// Peças reutilizáveis: cada função devolve { css, corpo, seek } para exportar() em base.mjs.
const TINTA = '#000', CINZA = '#8C8C8C', TRILHO = '#D9D6CC';
const FONTE = `todos('.fonte').forEach(e=>e.style.opacity=sai((t-1.3)/.8)*k)`;

/**
 * Lista de barras horizontais.
 * itens: [{ nome, detalhe?, valor, ini?, fim, cor?, conta? }], com ini e fim em fração da largura (0 a 1).
 */
export function barras(itens, { casas = 2, prefixo = '', sufixo = '', denso = false, topo = 112, passo = 234, atraso = 0.3 } = {}) {
  const m = denso ? { nome: 31, val: 46, pre: 26, gap: 4, h: 10 } : { nome: 52, val: 92, pre: 42, gap: 16, h: 22 };
  return {
    css: `.topo{display:flex;justify-content:space-between;align-items:baseline}
.nome{font-size:${m.nome}px;font-weight:500;letter-spacing:-.03em;white-space:nowrap}.nome em{font-style:normal;color:#666}
.val{font-size:${m.val}px;line-height:1.1;font-weight:600;letter-spacing:-.05em;font-variant-numeric:tabular-nums;white-space:nowrap}.val small{font-size:${m.pre}px;font-weight:500;letter-spacing:-.02em;margin-right:14px;color:#666}.val b{font-weight:inherit}.val small.suf{margin:0 0 0 8px}
.trilho{position:relative;margin-top:${m.gap}px;height:${m.h}px}.trilho:before{content:"";position:absolute;left:0;top:${m.h / 2 - 1}px;height:2px;width:100%;background:${TRILHO};transform-origin:left;transform:scaleX(var(--t,1))}
.barra{position:absolute;top:0;bottom:0;transform-origin:left}`,
    corpo: itens.map((d, i) => `<div class="dir lin" style="top:${topo + i * passo}px" data-v="${d.valor}" data-conta="${d.conta === false ? 0 : 1}">
<div class="topo"><span class="nome">${d.nome}${d.detalhe ? ` <em>${d.detalhe}</em>` : ''}</span><span class="val">${prefixo ? `<small>${prefixo}</small>` : ''}<b>${d.valor}</b>${sufixo ? `<small class="suf">${sufixo}</small>` : ''}</span></div>
<div class="trilho"><div class="barra" style="left:${(d.ini || 0) * 100}%;width:${(d.fim - (d.ini || 0)) * 100}%;background:${d.cor || TINTA}"></div></div></div>`).join(''),
    seek: `(t,k)=>{todos('.lin').forEach((e,i)=>{
      const u=t-i*${atraso}, entra=sai(u/.6), g=sai((u-.1)/1.4)*k, conta=e.dataset.conta==='1';
      const nome=e.querySelector('.nome'), val=e.querySelector('.val');
      nome.style.opacity=entra*k; nome.style.transform='translateY('+(1-entra)*20+'px)';
      e.querySelector('.trilho').style.setProperty('--t',entra*k);
      e.querySelector('.barra').style.transform='scaleX('+g+')';
      val.style.opacity=conta?clamp(g*5):entra*k;
      if(conta) e.querySelector('b').textContent=num(e.dataset.v*g,${casas});
    });${FONTE}}`,
  };
}

/**
 * Séries no tempo, com ponto que percorre a linha e rótulo direto no fim.
 * series: [{ nome, pontos: [[x, y]], rotulo, cor?, marcos?: [{ x, y, texto, abaixo?, sobe?, ancora? }] }]
 */
export function linhas(series, { xMin, xMax, yMin, yMax, eixoX, eixoY, altura = 660 }) {
  const X0 = 70, X1 = 720, Y0 = 30, Y1 = altura - 70;
  const X = x => X0 + (X1 - X0) * (x - xMin) / (xMax - xMin), Y = y => Y1 - (Y1 - Y0) * (y - yMin) / (yMax - yMin);
  const grade = eixoY.map(v => `<line x1="${X0}" x2="${X1}" y1="${Y(v)}" y2="${Y(v)}" stroke="${TRILHO}" stroke-width="2"/><text x="${X0 - 18}" y="${Y(v) + 9}" font-size="26" text-anchor="end" fill="#666">${String(v).replace('.', ',')}</text>`).join('')
    + eixoX.map(([x, txt]) => `<text x="${X(x)}" y="${Y1 + 50}" font-size="26" text-anchor="middle" fill="#666">${txt}</text>`).join('');
  const px = series.map(s => s.pontos.map(([x, y]) => [X(x), Y(y)]));
  const cor = s => s.cor || TINTA;
  const tracos = series.map((s, i) => `<path clip-path="url(#corte)" d="M${px[i].map(q => q.join(',')).join('L')}" fill="none" stroke="${cor(s)}" stroke-width="8" stroke-linejoin="round"/><circle class="cabeca" r="13" fill="${cor(s)}"/>
<g class="fim"><text x="${X1 + 34}" y="${Y(s.pontos.at(-1)[1]) + 18}" font-size="64" font-weight="600" letter-spacing="-3" fill="${s.cor ? '#666' : TINTA}">${s.rotulo}</text>
<text x="${X1 + 36}" y="${Y(s.pontos.at(-1)[1]) + 54}" font-size="27" font-weight="500" letter-spacing="-.5" fill="#666">${s.nome}</text></g>`
    + (s.marcos || []).map(m => `<g class="marco" data-x="${X(m.x)}"><circle cx="${X(m.x)}" cy="${Y(m.y)}" r="9" fill="${cor(s)}"/><text x="${X(m.x)}" y="${Y(m.y) + (m.abaixo ? 50 : -(m.sobe || 24))}" font-size="34" font-weight="600" letter-spacing="-1" text-anchor="${m.ancora || 'middle'}" fill="${s.cor ? '#666' : TINTA}">${m.texto}</text></g>`).join('')).join('');
  return {
    css: '.graf{top:100px;overflow:visible}',
    corpo: `<svg class="dir graf" width="930" height="${altura}" font-family="Manrope" font-weight="500"><defs><clipPath id="corte"><rect id="janela" x="0" y="-20" width="930" height="${altura}"/></clipPath></defs><g id="grade">${grade}</g>${tracos}</svg>`,
    seek: `(t,k)=>{
      const q=clamp((t-.2)/1.9), p=(q<.5?4*q**3:1-(2-2*q)**3/2)*k, x=${X0 - 6}+p*${X1 - X0 + 12};
      document.querySelector('#grade').style.opacity=sai(t/.6)*k;
      document.querySelector('#janela').setAttribute('width',x);
      const pts=${JSON.stringify(px.map(a => a.map(b => b.map(n => +n.toFixed(1)))))};
      todos('.cabeca').forEach((e,i)=>{const s=pts[i], cx=Math.min(Math.max(x,s[0][0]),s[s.length-1][0]);
        let j=s.length-1; while(j>0&&s[j][0]>cx) j--;
        const a=s[j], b=s[Math.min(j+1,s.length-1)], f=b[0]>a[0]?(cx-a[0])/(b[0]-a[0]):0;
        e.setAttribute('cx',cx); e.setAttribute('cy',a[1]+(b[1]-a[1])*f); e.style.opacity=clamp(p*25)});
      todos('.marco').forEach(e=>e.style.opacity=clamp((x-e.dataset.x)/40)*k);
      todos('.fim').forEach(e=>{const o=sai((t-1.75)/.7);e.style.opacity=o*k;e.style.transform='translateX('+(1-o)*-16+'px)'});
      ${FONTE}}`,
  };
}

/** Colunas verticais. itens: [{ nome, valor, destaque }]; só as de destaque levam número. */
export function colunas(itens, { max, casas = 0, altura = 660 }) {
  const passo = 930 / itens.length, Y1 = altura - 70, Y0 = 70, escala = (Y1 - Y0) / max;
  return {
    css: '.graf{top:100px;overflow:visible}',
    corpo: `<svg class="dir graf" width="930" height="${altura}" font-family="Manrope" font-weight="500">${itens.map((d, i) => {
      const cx = passo * (i + 0.5);
      return `<g class="col" data-v="${d.valor}" data-h="${d.valor * escala}"><rect x="${cx - 24}" width="48" fill="${d.destaque ? TINTA : '#BDBAB0'}"/>${d.destaque ? `<text class="n" x="${cx}" font-size="36" font-weight="600" letter-spacing="-1.5" text-anchor="middle">${d.valor}</text>` : ''}<text class="m" x="${cx}" y="${Y1 + 46}" font-size="27" text-anchor="middle" fill="${d.destaque ? TINTA : '#666'}">${d.nome}</text></g>`;
    }).join('')}<line id="chao" x1="0" x2="930" y1="${Y1}" y2="${Y1}" stroke="${TINTA}" stroke-width="2"/></svg>`,
    seek: `(t,k)=>{todos('.col').forEach((e,i)=>{const u=t-i*.07, g=sai(u/1.3)*k, h=e.dataset.h*g, r=e.querySelector('rect'), n=e.querySelector('.n');
      r.setAttribute('height',h); r.setAttribute('y',${Y1}-h); e.querySelector('.m').style.opacity=sai(u/.5)*k;
      if(n){n.setAttribute('y',${Y1}-h-20); n.textContent=num(e.dataset.v*g,${casas}); n.style.opacity=clamp(g*5)}});
      document.querySelector('#chao').style.transform='scaleX('+sai(t/.8)*k+')';${FONTE}}`,
  };
}
/**
 * Corte de parede em camadas empilhadas, com rótulo à direita de cada uma.
 * bandas: [{ h, cor, hachura?, perfil?, sep? }] de cima para baixo, em px; perfil desenha um C de aço na banda.
 * rotulos: [{ banda, nome, detalhe?, apagado? }]: banda é o índice (ou fração, para cair dentro de uma banda alta).
 */
export function corte(bandas, rotulos, { topo = 112, largura = 300, cimo = 'lado de fora', baixo = 'lado de dentro' } = {}) {
  let y = 0;
  const pos = bandas.map(b => { const r = { ...b, y }; y += b.h; return r; });
  const total = y, alvo = i => { const b = pos[Math.floor(i)]; return b.y + b.h * (i % 1 || 0.5); };
  let ultimo = -99;
  const rot = rotulos.map(r => { const a = alvo(r.banda), ly = Math.max(a, ultimo + 94); ultimo = ly; return { ...r, a, ly }; });
  const banda = (b, i) => `<div class="banda" data-i="${i}" style="top:${b.y}px;height:${b.h}px;${b.sep ? 'box-shadow:inset 0 -4px 0 #F4F2EC;' : ''}background:${b.hachura ? `repeating-linear-gradient(135deg,${b.hachura} 0 5px,${b.cor} 5px 13px)` : b.cor}">${b.perfil
    ? `<svg width="${largura}" height="${b.h}"><path d="M${largura * .46} 5H${largura * .22}V${b.h - 5}H${largura * .46}" fill="none" stroke="${b.perfil}" stroke-width="9"/></svg>` : ''}</div>`;
  return {
    css: `.corte{top:${topo}px;height:${Math.max(total, ultimo + 40)}px}.corte .banda{position:absolute;left:0;width:${largura}px;transform-origin:left}
.corte svg.guia{position:absolute;left:0;top:0;overflow:visible}.corte .banda svg{display:block}
.rot{position:absolute;left:${largura + 70}px;transform:translateY(-50%)}.rot b{display:block;font-size:36px;font-weight:600;letter-spacing:-.035em;line-height:1.1}
.rot span{display:block;font-size:25px;font-weight:500;color:#666;letter-spacing:-.01em;margin-top:4px}.rot.apagado b{color:#8F8C84}
.lado{position:absolute;left:0;font-size:24px;font-weight:600;color:#666;letter-spacing:.02em;text-transform:uppercase}`,
    corpo: `<div class="dir corte"><p class="lado" style="top:-44px">${cimo}</p>${pos.map(banda).join('')}
<svg class="guia" width="930" height="${total}">${rot.map((r, i) => `<polyline class="fio" data-i="${i}" points="${largura + 8},${r.a} ${largura + 34},${r.a} ${largura + 56},${r.ly}" fill="none" stroke="#8C8C8C" stroke-width="2"/>`).join('')}</svg>
${rot.map((r, i) => `<div class="rot${r.apagado ? ' apagado' : ''}" data-i="${i}" style="top:${r.ly}px"><b>${r.nome}</b>${r.detalhe ? `<span>${r.detalhe}</span>` : ''}</div>`).join('')}
<p class="lado" style="top:${total + 14}px">${baixo}</p></div>`,
    seek: `(t,k)=>{todos('.corte .banda').forEach((e,i)=>{const g=sai((t-i*.16)/.7);e.style.transform='scaleX('+g*k+')'});
      todos('.rot,.fio').forEach(e=>{const u=sai((t-.35-e.dataset.i*.16)/.6);e.style.opacity=u*k;if(e.classList.contains('rot'))e.style.transform='translate('+(1-u)*-14+'px,-50%)'});
      todos('.lado').forEach(e=>e.style.opacity=sai(t/.6)*k);${FONTE}}`,
  };
}

export { CINZA };
