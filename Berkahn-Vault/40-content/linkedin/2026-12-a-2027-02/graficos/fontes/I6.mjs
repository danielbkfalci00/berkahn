// Mostrar o sistema a quem nunca viu. Post de 27/01/2027, plano B do roteiro V2: só entra se a obra não for filmada até lá.
// Ideia: a troca de foto sobe por vãos, como chapa entre montantes, e no fim três chapas fecham a parede da própria foto. O texto fica nela.
// Fotos reais da obra (dez/2026), só as que não mostram rosto. É um interior comercial: não escrever "casa", local nem cliente.
// node I6.mjs grava o vídeo · node I6.mjs 1 4.5 8 grava só esses segundos em scripts/.cache/amostras/i6
import { writeFileSync } from 'node:fs';
import { foto } from './paginas.mjs';
import { exportarFilme, tituloVivo } from './video.mjs';

const OBRA = 'Docs/banco-imagens/obras-projetos/2026-12-obra-interior-comercial/', w = 1080, h = 1350, dur = 19;
const trata = (arq, corte, mais) => foto(OBRA + arq, { corte, w, h, satur: 0.82, contraste: 1.08, nitidez: 0.6, ...mais });
const guia = await trata('01-guia-no-piso-laser.jpeg', [0, 80, 960, 1200]), canto = await trata('10-montantes-canto-a.jpeg', [0, 0, 960, 1200]);
const carro = await trata('12-piso-protegido-carrinho-a.jpeg', [0, 100, 1200, 1500], { brilho: 0.92 }), frente = await trata('09-montantes-frente.jpeg', [0, 40, 960, 1200]);

const linha = (f, ...p) => p.map(q => f.em(...q).join(' ')).join('L');
// chapas de 1,20 m: cada uma cobre dois vãos entre os montantes da foto 09
const topo = x => 371 + x * 0.015, pe = x => 1113 - x * 0.042, chapas = [[0, 169], [169, 372], [372, 583]].map(([a, b]) => `<path class="chapa" d="M${linha(frente, [a, topo(a)], [b, topo(b)], [b, pe(b)], [a, pe(a)])}Z"/>`).join('');
const cena = (id, f, ox, oy, extra = '') => `<div class="abs cena" id="${id}"><div class="cam" style="transform-origin:${ox}% ${oy}%"><img src="${f.src}">${extra}</div></div>`;
const T = [0, 5.2, 9.6, 12.2]; // entrada de cada foto

const html = `${cena('c0', guia, 62, 42, `<svg class="abs" width="${w}" height="${h}"><g fill="none" stroke-linecap="round"><path class="laser" pathLength="1" d="M${linha(guia, [352, 1003], [742, 618])}"/><path class="laser" pathLength="1" d="M${linha(guia, [270, 981], [960, 1149])}"/></g></svg><i class="abs noite"></i>`)}
${cena('c1', canto, 70, 0)}${cena('c2', carro, 40, 70)}
${cena('c3', frente, 30, 60, `<svg class="abs" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#F4F2EC"/><stop offset="1" stop-color="#DEDAD1"/></linearGradient></defs>${chapas}</svg>`)}
<i class="veu" id="cima" style="top:0;height:560px;background:linear-gradient(180deg,rgba(0,0,0,.82) 30%,transparent)"></i><i class="veu" style="top:1080px;height:270px;background:linear-gradient(180deg,transparent,rgba(0,0,0,.78) 62%)"></i>
${tituloVivo(['Como uma parede', 'de aço é montada'], 78, 108, '', 't0')}${tituloVivo(['Aço galvanizado,', 'montagem a seco'], 78, 108, '', 't1')}
${tituloVivo(['Em 2027 vamos', 'mostrar mais', 'das nossas obras', 'por aqui'], 590, 72, 'color:#000;font-weight:400;line-height:1.16;letter-spacing:-.035em', 't2')}`;

const css = `.cena,.cam,.cam img,.noite{left:0;top:0;width:${w}px;height:${h}px}.cam{position:absolute}.cam img{position:absolute;display:block}.noite{background:#000}
.laser{stroke:#ff4a3d;stroke-width:4;stroke-dasharray:1 1;filter:drop-shadow(0 0 7px #ff2a1c)}.chapa{fill:url(#g);stroke:#8f8b83;stroke-width:2}`;

const seek = `s=>{const T=${JSON.stringify(T)},F=[5.9,10.3,12.9,${dur}];
  // cada foto sobe em cinco vãos, da esquerda para a direita
  T.forEach((t,i)=>{const c=um('#c'+i),vis=i===0?s<F[0]:s>=t&&s<F[i]+.01;c.style.visibility=vis?'visible':'hidden';if(!vis)return;
    if(i){let d='';for(let k=0;k<5;k++){const a=vai((s-t-k*.07)/.42),y=${h}*(1-a);d+='M'+k*216+' '+y.toFixed(1)+'H'+((k+1)*216+.6)+'V${h}H'+k*216+'Z'}c.style.clipPath='path("'+d+'")'}
    const k=faixa(s,t,i<3?T[i+1]+.7:t+3.4);c.querySelector('.cam').style.transform=i<3?'scale('+(1+.075*k).toFixed(5)+')':'scale('+(1.075-.075*vai(k)).toFixed(5)+')'});
  todos('.laser').forEach((e,i)=>{e.style.strokeDashoffset=1-vai((s-.25-i*.5)/1.1);e.style.opacity=1-.55*faixa(s,2.4,3.6)});
  um('.noite').style.opacity=.9*(1-vai((s-.9)/1.7));
  subir('#t0',s-.5);ver('#t0',1-faixa(s,4.8,5.2));subir('#t1',s-5.9);ver('#t1',faixa(s,5.7,5.8)*(1-faixa(s,9.2,9.6)));ver('#cima',1-faixa(s,9.2,9.7));
  todos('.chapa').forEach((e,i)=>{const k=vai((s-15-i*.42)/.75);e.style.clipPath='inset('+((1-k)*100).toFixed(2)+'% 0 0 0)'});
  subir('#t2',s-16.5,.1);ver('#t2',faixa(s,16.4,16.5))}`;

const so = process.argv.slice(2).map(Number), r = await exportarFilme('I6-mostrar-o-sistema', { w, h, dur, volta: 0.6, montantes: 10, css, html, seek, ...(so.length ? { so } : {}) });
r?.forEach((b, i) => writeFileSync(`scripts/.cache/amostras/i6/${String(so[i]).replace('.', '_')}.jpg`, b));
