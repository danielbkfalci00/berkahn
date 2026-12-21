// Post 10 (14/01/2027), laje seca em steel frame: mini vídeo com corte 3D explodido do entrepiso.
// Direção: fundo grafite, Manrope fina com caixa alta espaçada, fotos de material em luz rasante, grão de filme.
// Fatos do artigo laje-seca-steel-frame (fontes conferidas em notas/10.md). Sem áudio: todo o texto fica na tela.
// Assets em Docs/banco-imagens/video-10-laje-seca/ (gerados no Codex, ver PROMPT.md). Arquivo ausente vira
// textura procedural, para dar para revisar o movimento antes de as imagens chegarem.
// Uso: node <este arquivo>             renderiza PNG de capa e MP4
//      node <este arquivo> --amostras  grava só alguns quadros para revisão
import sharp from 'sharp';
import { existsSync } from 'node:fs';
import { fonte, W, H } from './base.mjs';
import { exportarVideo, amostras } from './video.mjs';

const PASTA = 'Docs/banco-imagens/video-10-laje-seca/';
// A lã do Codex sai amarelo-limão; no corte pequeno isso lê como desenho, então tira saturação.
const AJUSTE = { 't-la-mineral.png': { saturation: 0.5, brightness: 0.88 } };
async function img(nome, largura, q = 86) {
  if (!existsSync(PASTA + nome)) return '';
  const b = await sharp(PASTA + nome).resize({ width: largura, withoutEnlargement: true }).modulate(AJUSTE[nome] || {}).jpeg({ quality: q, mozjpeg: true }).toBuffer();
  return 'data:image/jpeg;base64,' + b.toString('base64');
}
const FOTO = await img('01-suite-pronta.png', 2200);
const MACROS = await Promise.all(['02-vigas-la', '03-banda-acustica', '04-placa-estrutural', '05-manta-flutuante', '06-piso-madeira', '07-forro-desacoplado'].map(n => img(n + '.png', 1200)));
const TEX = Object.fromEntries(await Promise.all(['aco-galvanizado', 'la-mineral', 'borracha-preta', 'placa-cimenticia', 'manta-grafite', 'carvalho', 'gesso'].map(async n => [n.split('-')[0], await img('t-' + n + '.png', 512, 90)])));

// Linha do tempo (s)
const INTRO = 5.2, ST = 5.3, D = 3.1, FIM_PASSOS = ST + 6 * D, NUM = FIM_PASSOS + 1.0, DB = NUM + 6.2, FECHO = DB + 7.2, DURACAO = FECHO + 6;

const camadas = [
  { nome: 'Vigas de aço galvanizado', desc: 'Vencem o vão entre as paredes. A lã mineral na cavidade trata o ruído aéreo.', det: 'Dimensionadas por engenheiro' },
  { nome: 'Banda acústica', desc: 'Fica sobre cada viga e reduz a vibração. Só entra antes da placa.', det: 'Entra antes da placa' },
  { nome: 'Placa estrutural', desc: 'Base do piso e diafragma da estrutura. Parafusada, sem concreto e sem cura.', det: 'Painel 40 mm ou OSB 18 mm' },
  { nome: 'Manta flutuante', desc: 'Corta o ruído de impacto. Não encosta nas paredes e sobe 10 a 15 cm pelo perímetro.', det: 'Sobe 10 a 15 cm na parede' },
  { nome: 'Piso', desc: 'Vinílico, laminado ou madeira. Banheiros e porcelanato grande pedem laje mista.', det: 'Vinílico, laminado ou madeira' },
  { nome: 'Forro desacoplado', desc: 'Pendurado em perfil próprio, sem fixação direta na viga, para o passo não descer.', det: 'Sem fixação direta na viga' },
];

// Geometria do corte: plano x por y, altura z, espessuras exageradas para leitura.
// Empilhamento de baixo para cima: forro (0), vigas (1), banda (2), placa (3), manta (4), piso (5).
const LX = 780, LY = 520, NV = 8, PV = (LY - 12) / (NV - 1);
const box = (x, y, z, w, d, h, cls) => `<div class="bx ${cls}" style="--x:${x}px;--y:${y}px;--z:${z}px;--w:${w}px;--d:${d}px;--h:${h}px">
<i class="f tp"></i><i class="f fr"></i><i class="f bk"></i><i class="f lf"></i><i class="f rt"></i></div>`;
const vigas = Array.from({ length: NV }, (_, i) => i * PV);
const geo = [
  { ordem: 1, base: 52, tex: 'la', html: vigas.slice(0, -1).map(y => box(4, y + 14, 0, LX - 8, PV - 16, 54, 'la')).join('') + vigas.map(y => box(0, y, 0, LX, 12, 72, 'aco')).join('') },
  { ordem: 2, base: 124, tex: 'borracha', html: vigas.map(y => box(0, y - 1, 0, LX, 14, 5, 'borracha')).join('') },
  { ordem: 3, base: 129, tex: 'placa', html: box(0, 0, 0, LX, LY, 26, 'placa') },
  { ordem: 4, base: 155, tex: 'manta', html: box(0, 0, 0, LX, LY, 7, 'manta') + box(0, 0, 7, LX, 7, 46, 'manta') + box(0, 7, 7, 7, LY - 7, 46, 'manta') },
  { ordem: 5, base: 162, tex: 'carvalho', html: box(14, 14, 0, LX - 14, LY - 14, 16, 'carvalho') },
  { ordem: 0, base: 0, tex: 'gesso', html: box(0, 0, 0, LX, LY, 12, 'gesso') + [[90, 80], [LX - 90, 80], [90, LY - 80], [LX - 90, LY - 80], [LX / 2, LY / 2]].map(([x, y]) => box(x, y, 12, 5, 5, 40, 'aco')).join('') },
];

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Manrope;src:url(data:font/woff2;base64,${fonte});font-weight:200 800}
*{margin:0;box-sizing:border-box}
:root{--papel:#F2EEE6;--areia:#B9B0A0;--ambar:#F2D7AE}
body{width:${W}px;height:${H}px;background:#0E0E0D;color:var(--papel);font-family:Manrope;position:relative;overflow:hidden;-webkit-font-smoothing:antialiased}
.abs{position:absolute}
#foto{inset:0;overflow:hidden}#foto .im{position:absolute;inset:-4%;background:#1b1a18 center/cover no-repeat;${FOTO ? `background-image:url(${FOTO})` : 'background-image:radial-gradient(120% 90% at 80% 40%,#4a4033,#151412 70%)'}}
#foto:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(10,10,9,.84) 0%,rgba(10,10,9,.5) 42%,rgba(10,10,9,0) 72%)}
#luz{inset:0;background:linear-gradient(105deg,transparent 30%,rgba(255,214,160,.14) 48%,transparent 62%);mix-blend-mode:screen}
#palco{left:820px;top:40px;width:1100px;height:900px;perspective:2600px;perspective-origin:50% 30%}
#mundo{position:absolute;left:160px;top:330px;width:${LX}px;height:${LY}px;transform-style:preserve-3d}
.cam{position:absolute;inset:0;transform-style:preserve-3d}
.bx{position:absolute;left:var(--x);top:var(--y);width:var(--w);height:var(--d);transform:translateZ(var(--z));transform-style:preserve-3d}
.f{position:absolute;display:block;transform-origin:0 0;background-image:linear-gradient(rgba(255,222,176,var(--glow,0)),rgba(255,222,176,var(--glow,0))),linear-gradient(rgba(9,9,8,var(--sombra)),rgba(9,9,8,var(--sombra))),var(--tex);background-size:auto,auto,var(--tam,256px)}
.tp{left:0;top:0;width:100%;height:100%;transform:translateZ(var(--h));--sombra:calc(var(--dim,0)*.8)}
.fr,.bk{left:0;width:100%;height:var(--h);transform:translateZ(var(--h)) rotateX(-90deg)}
.fr{top:100%;--sombra:calc(.28 + var(--dim,0)*.62)}.bk{top:0;--sombra:calc(.6 + var(--dim,0)*.35)}
.lf,.rt{top:0;width:var(--h);height:100%;transform:translateZ(var(--h)) rotateY(90deg)}
.lf{left:0;--sombra:calc(.55 + var(--dim,0)*.4)}.rt{left:100%;--sombra:calc(.44 + var(--dim,0)*.5)}
.aco{--tex:var(--t-aco);--tam:180px}.la{--tex:var(--t-la);--tam:220px}.borracha{--tex:var(--t-borracha);--tam:120px}
.placa{--tex:var(--t-placa);--tam:300px}.manta{--tex:var(--t-manta);--tam:160px}.carvalho{--tex:var(--t-carvalho);--tam:340px}.gesso{--tex:var(--t-gesso);--tam:300px}
.ancora{position:absolute;right:0;top:50%;width:2px;height:2px;transform:translateZ(var(--ah,0px))}
#sombra{position:absolute;left:-80px;top:-60px;width:${LX + 160}px;height:${LY + 120}px;transform:translateZ(-80px);background:radial-gradient(closest-side,rgba(0,0,0,.7),transparent)}
.onda{position:absolute;left:50%;top:50%;width:40px;height:40px;margin:-20px;border-radius:50%;border:2px solid rgba(255,226,186,.9);opacity:0}
.rot{font-size:23px;font-weight:600;letter-spacing:.3em;text-transform:uppercase;color:var(--areia)}
.tit{font-weight:250;letter-spacing:-.025em;line-height:1.04}
.ln{display:block;overflow:hidden;padding-bottom:.12em;margin-bottom:-.12em}.ln>i{display:block;font-style:normal}
.txt{font-size:33px;line-height:1.42;font-weight:350;color:rgba(242,238,230,.72);letter-spacing:-.005em}
#intro{left:110px;top:270px;width:860px}#intro h1{font-size:100px;margin-top:34px}
.passo{left:110px;top:150px;width:660px;opacity:0}.passo .tit{font-size:76px;margin-top:26px}.passo .txt{margin-top:30px}
.passo .n{font-size:23px;font-weight:600;letter-spacing:.3em;color:var(--areia)}.passo .n b{color:var(--papel);font-weight:600}
#card{left:110px;top:590px;width:470px;height:264px;overflow:hidden;opacity:0;background:#191816}
#card .im{position:absolute;inset:0;background:center/cover no-repeat;opacity:0}
#card:after{content:"";position:absolute;inset:0;box-shadow:inset 0 0 0 1px rgba(242,238,230,.14)}
#cardrot{left:612px;top:826px;font-size:19px;letter-spacing:.24em;opacity:0;white-space:nowrap}
svg#fios{position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:visible}
.bloco{left:110px;opacity:0}
.big{font-size:168px;line-height:1;font-weight:200;letter-spacing:-.05em;font-variant-numeric:tabular-nums;white-space:nowrap}
.big small{font-size:58px;font-weight:300;letter-spacing:0;margin-right:18px;color:var(--areia)}.big em{font-style:normal;font-size:58px;font-weight:300;letter-spacing:0;margin-left:16px;color:var(--areia)}
.leg{font-size:31px;font-weight:350;color:rgba(242,238,230,.68);margin-top:14px}
.linha{width:700px}.linha .topo{display:flex;justify-content:space-between;align-items:baseline}
.linha .nome{font-size:38px;font-weight:300}.linha .val{font-size:54px;font-weight:250;letter-spacing:-.02em;white-space:nowrap}
.trilho{position:relative;height:16px;margin-top:10px}.trilho:before{content:"";position:absolute;left:0;right:0;top:7px;height:1px;background:rgba(242,238,230,.22)}
.barra{position:absolute;top:5px;height:5px;transform-origin:left;background:rgba(242,238,230,.38)}.alvo .barra{background:var(--ambar);height:7px;top:4px}
.alvo .nome,.alvo .val{color:#F7E6CC}.fraca .topo{opacity:.55}
.nota{font-size:22px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:var(--ambar)}
.fonte{left:110px;width:700px;top:826px;font-size:19px;line-height:1.45;font-weight:400;color:rgba(242,238,230,.46);opacity:0}
#fecho{left:110px;top:250px;width:900px}#fecho h2{font-size:92px}#fecho .txt{margin-top:34px;width:720px;opacity:0}
#marca{left:110px;top:930px;display:flex;gap:34px;align-items:baseline}
#marca b{font-size:30px;font-weight:800;letter-spacing:.32em}#marca span{font-size:24px;font-weight:400;letter-spacing:.12em;color:var(--areia)}
#vinheta{inset:0;background:radial-gradient(130% 100% at 55% 45%,transparent 55%,rgba(0,0,0,.55))}
#grao{left:0;top:0;width:${W}px;height:${H}px;opacity:.09;mix-blend-mode:overlay}
#preto{inset:0;background:#000}
</style>
<div id="foto" class="abs"><div class="im"></div></div><div id="luz" class="abs"></div>
<div id="palco" class="abs"><div id="mundo"><div class="cam" id="cam"><div id="sombra"></div>
${geo.map((g, i) => `<div class="cam camada" data-i="${i}">${g.html}<i class="ancora" style="--ah:${i === 0 ? 40 : 14}px"></i>${i === 4 ? '<i class="onda"></i><i class="onda"></i><i class="onda"></i>' : ''}</div>`).join('')}
</div></div></div>
<div id="intro" class="abs"><p class="rot ln"><i>Laje seca</i></p>
<h1 class="tit">${['As seis camadas', 'de um piso em', 'Light Steel Frame.'].map(l => `<span class="ln"><i>${l}</i></span>`).join('')}</h1></div>
${camadas.map((c, i) => `<div class="passo abs" data-i="${i}"><p class="n"><b>${String(i + 1).padStart(2, '0')}</b> / 06</p>
<h2 class="tit">${c.nome}</h2><p class="txt">${c.desc}</p></div>`).join('')}
<div id="card" class="abs">${MACROS.map((m, i) => `<div class="im" data-i="${i}" style="background-image:${m ? `url(${m})` : `var(--t-${geo[i].tex})`};${m ? '' : 'background-size:380px'}"></div>`).join('')}</div>
<p id="cardrot" class="abs rot"></p>
<svg id="fios"><line id="fio" stroke="rgba(242,238,230,.55)" stroke-width="1.5"/><circle id="anel" r="15" fill="none" stroke="rgba(242,215,174,.7)" stroke-width="1.5"/><circle id="ponto" r="6" fill="#F2D7AE"/></svg>
<div class="bloco abs" id="num1" style="top:150px"><p class="rot">Placa estrutural de 40 mm</p><p class="big" style="margin-top:30px"><small>R$</small><span data-conta="155.08" data-casas="2">155,08</span></p><p class="leg">por m² de painel, só o material</p></div>
<div class="bloco abs" id="num2" style="top:520px"><p class="big"><span data-conta="500" data-casas="0">500</span><em>kg/m²</em></p><p class="leg">de carga com três apoios, segundo o fabricante</p></div>
<p class="fonte abs" id="fnum">Preço: SINAPI, insumo 39638, outubro de 2026, média nacional, sem vigas, mão de obra e acabamento. Carga: ficha do Painel Wall 40 mm, Eternit.</p>
<div class="bloco abs" id="db" style="top:130px"><p class="rot">Ruído de passo · NBR 15575-3</p><h2 class="tit" style="font-size:68px;margin-top:26px">Quanto menor o número,<br>mais silencioso.</h2>
<div style="margin-top:54px;display:grid;gap:28px">
${[['Superior', 'até 55 dB', 0, 37.5, 'fraca'], ['Intermediário', '56 a 65 dB', 40, 62.5, 'alvo'], ['Mínimo', '66 a 80 dB', 65, 100, 'fraca']].map(([n, v, a, b, c]) => `<div class="linha ${c}"><div class="topo"><span class="nome">${n}</span><span class="val">${v}</span></div><div class="trilho"><div class="barra" style="left:${a}%;width:${b - a}%"></div></div></div>`).join('')}
</div><p class="nota" id="nota" style="margin-top:30px">Faixa alcançável com banda, manta e forro</p></div>
<p class="fonte abs" id="fdb">L'nT,w, ruído de impacto entre pavimentos (ABNT NBR 15575-3). O sobrado unifamiliar não é obrigado, mas a régua serve de meta.</p>
<div id="fecho" class="abs"><h2 class="tit">${['Banda, manta e', 'forro precisam estar', 'no projeto.'].map(l => `<span class="ln"><i>${l}</i></span>`).join('')}</h2>
<p class="txt">Com o piso assentado, incluir a banda ou a manta exige desmontar o que já está pronto.</p></div>
<div id="vinheta" class="abs"></div><canvas id="grao" class="abs" width="480" height="270"></canvas>
<div id="marca" class="abs"><b>BERKAHN</b><span>berkahn.com.br</span></div><div id="preto" class="abs"></div>
<script>
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const cl=t=>Math.min(1,Math.max(0,t)), lerp=(a,b,t)=>a+(b-a)*t;
const eo=t=>1-(1-cl(t))**4, eio=t=>{t=cl(t);return t<.5?8*t**4:1-(-2*t+2)**4/2};
// Mola amortecida em forma fechada: vai de 0 a 1 passando um pouco do alvo.
const mola=(t,z=.62,w=11)=>{if(t<=0)return 0;const wd=w*Math.sqrt(1-z*z);return 1-Math.exp(-z*w*t)*(Math.cos(wd*t)+z*w/wd*Math.sin(wd*t))};
const num=(v,c)=>v.toLocaleString('pt-BR',{minimumFractionDigits:c,maximumFractionDigits:c});
const INTRO=${INTRO},ST=${ST},D=${D},FIM=${FIM_PASSOS},NUM=${NUM},DB=${DB},FECHO=${FECHO};
const BASE=${JSON.stringify(geo.map(g => g.base))},ORDEM=${JSON.stringify(geo.map(g => g.ordem))},ROT=${JSON.stringify(camadas.map(c => c.det))};

// Texturas procedurais, usadas só quando falta o arquivo do Codex.
let sem=7;const rnd=()=>(sem=(sem*16807)%2147483647)/2147483647;
function tex(fn,n=256){const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');fn(g,n);return c.toDataURL('image/jpeg',.9)}
function ruido(g,n,b,amp){const d=g.getImageData(0,0,n,n);for(let i=0;i<d.data.length;i+=4){const v=(rnd()-.5)*amp;d.data[i]=b[0]+v;d.data[i+1]=b[1]+v;d.data[i+2]=b[2]+v;d.data[i+3]=255}g.putImageData(d,0,0)}
const PROC={
 aco:tex((g,n)=>{ruido(g,n,[168,172,174],24);for(let i=0;i<90;i++){const v=rnd()>.5?235:120;g.fillStyle='rgba('+v+','+v+','+(v+6)+','+(.05+rnd()*.08)+')';g.beginPath();const x=rnd()*n,y=rnd()*n,r=8+rnd()*26;for(let k=0;k<6;k++){const a=k/6*6.283+rnd();g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.fill()}}),
 la:tex((g,n)=>{ruido(g,n,[214,190,120],30);g.lineWidth=1.2;for(let i=0;i<700;i++){g.strokeStyle=rnd()>.5?'rgba(245,225,150,.35)':'rgba(150,120,70,.3)';g.beginPath();let x=rnd()*n,y=rnd()*n;g.moveTo(x,y);for(let k=0;k<4;k++){x+=(rnd()-.5)*40;y+=(rnd()-.5)*14;g.lineTo(x,y)}g.stroke()}}),
 borracha:tex((g,n)=>ruido(g,n,[30,30,31],16)),
 placa:tex((g,n)=>{ruido(g,n,[176,172,164],22);for(let i=0;i<900;i++){g.fillStyle='rgba(90,86,80,'+rnd()*.35+')';g.fillRect(rnd()*n,rnd()*n,1+rnd()*2,1+rnd()*2)}}),
 manta:tex((g,n)=>{ruido(g,n,[64,64,66],40);for(let i=0;i<1400;i++){const v=40+rnd()*70|0;g.fillStyle='rgb('+v+','+v+','+(v+4)+')';g.fillRect(rnd()*n,rnd()*n,2,2)}}),
 carvalho:tex((g,n)=>{const h=n/4;for(let r=0;r<4;r++){g.fillStyle='rgb('+[176+rnd()*20|0,138+rnd()*16|0,96+rnd()*12|0]+')';g.fillRect(0,r*h,n,h);for(let k=0;k<60;k++){g.strokeStyle='rgba(90,60,35,'+(.08+rnd()*.14)+')';g.lineWidth=.6+rnd()*1.4;const y=r*h+rnd()*h,a=rnd()*2;g.beginPath();g.moveTo(0,y);for(let x=0;x<=n;x+=16)g.lineTo(x,y+Math.sin(x/40+k)*a);g.stroke()}g.fillStyle='rgba(40,25,12,.55)';g.fillRect(0,r*h,n,1.5);g.fillRect(rnd()*n,r*h,1.5,h)}}),
 gesso:tex((g,n)=>ruido(g,n,[236,232,224],8)),
};
const REAL=${JSON.stringify(TEX)};
const usadas=[];for(const k in PROC){const u=REAL[k]||PROC[k];usadas.push(u);document.documentElement.style.setProperty('--t-'+k,'url('+u+')')}
window.pronto=Promise.all(usadas.concat([...document.querySelectorAll('#card .im,#foto .im')].map(e=>(getComputedStyle(e).backgroundImage.match(/url\\("?(data:[^")]+)/)||[])[1]).filter(Boolean)).map(u=>{const i=new Image();i.src=u;return i.decode()}));

// Grão de filme com semente pelo número do quadro, para o render ser reprodutível.
const gc=$('#grao').getContext('2d'),gd=gc.createImageData(480,270);
function grao(q){let s=(q*9301+49297)%233280||1;for(let i=0;i<gd.data.length;i+=4){s=(s*16807)%2147483647;const v=s&255;gd.data[i]=gd.data[i+1]=gd.data[i+2]=v;gd.data[i+3]=255}gc.putImageData(gd,0,0)}

const linhas=(el,t,atraso,dur)=>el.querySelectorAll('.ln>i').forEach((e,i)=>{const p=eo((t-i*atraso)/dur);e.style.transform='translateY('+(1-p)*105+'%)';e.style.opacity=p;e.style.filter='blur('+(1-p)*10+'px)'});
const fade=(el,p,dy=26)=>{el.style.opacity=p;el.style.transform='translateY('+(1-p)*dy+'px)'};
const janela=(t,a,b,ent=.6,sai=.45)=>eo((t-a)/ent)*cl((b-t)/sai);

window.seek=(t,capa)=>{
  if(capa) t=FIM-0.01;
  grao(Math.round(t*30));
  $('#preto').style.opacity=capa?0:Math.max(cl(1-t/.6),cl((t-(FECHO+5.4))/.6));
  // Foto da suíte: abre e fecha o vídeo, com empurrão lento de câmera e um feixe de luz que atravessa.
  const fotoIn=capa?0:Math.max(cl((INTRO+.9-t)/1.1),eo((t-FECHO+.2)/1.2));
  $('#foto').style.opacity=fotoIn;
  const zf=t<FECHO?lerp(1.02,1.12,eio(t/(INTRO+1))):lerp(1.09,1.03,eo((t-FECHO)/6));
  $('#foto .im').style.transform='scale('+zf+') translateX('+(t<FECHO?-eio(t/7)*1.5:0)+'%)';
  $('#luz').style.opacity=fotoIn*.9;$('#luz').style.transform='translateX('+lerp(-40,40,cl((t<FECHO?t:t-FECHO)/6))+'%)';
  const intro=$('#intro');intro.style.opacity=capa?1:cl((INTRO-t)/.5);linhas(intro,capa?99:t-.5,.14,1.1);
  if(capa){intro.style.top='190px';intro.querySelector('h1').style.fontSize='86px'}
  // Câmera do corte: entra na transição, orbita devagar o tempo todo e some no fecho.
  const ent=capa?1:eio((t-INTRO+.4)/1.6),saiC=capa?1:cl((FECHO+.6-t)/.9);
  $('#palco').style.opacity=ent*saiC;
  const orb=capa?-34:lerp(-48,-26,eio((t-INTRO)/(FECHO-INTRO)));
  const inc=capa?57:lerp(64,55,eio((t-INTRO)/(FIM-INTRO)));
  const esc=lerp(.82,1,ent)*(t>NUM&&!capa?lerp(1,.94,eio((t-NUM)/1.5)):1);
  $('#cam').style.transform='translateY('+(capa?60:lerp(120,0,ent))+'px) rotateX('+inc+'deg) rotateZ('+orb+'deg) scale('+esc+')';
  // Camadas: cada uma cai na sua vez com mola; ficam abertas nos passos e se fecham depois.
  const abre=capa?1:1-eio((t-FIM-.1)/1.3);
  const at=Math.min(5,Math.max(0,Math.floor((t-ST)/D)));
  $$('.camada').forEach(e=>{const i=+e.dataset.i,ini=ST+i*D,m=capa?1:mola(t-ini-.15),dir=i===5?-1:1;
    // Nos números, manta e piso sobem para mostrar a placa; a placa fica no lugar.
    const ergue=capa||(i!==3&&i!==4)?0:110*eio((t-NUM-.3)/1)*cl((DB-t)/.8);
    e.style.transform='translateZ('+(BASE[i]+ORDEM[i]*62*abre+dir*(1-m)*320+ergue)+'px)';e.style.opacity=capa?1:cl((t-ini-.1)/.25);
    let dim=0;if(!capa&&t<FIM+.3&&t>=ST)dim=i===at?0:.62;
    if(!capa&&t>NUM&&t<DB+.4)dim=i===2?0:lerp(0,.66,eo((t-NUM)/.6))*cl((DB+.4-t)/.4);
    e.style.setProperty('--dim',dim);
    let glow=0;if(!capa&&t>DB+.6&&t<FECHO+.6){const c=(t-DB-.6)%1.8,amp=[.2,.4,.3,.25,.5,.12][i],ord=5-ORDEM[i];glow=amp*Math.exp(-((c-ord*.12)**2)/.02)*cl((FECHO-t)/.6)}
    e.style.setProperty('--glow',glow);
  });
  $$('.onda').forEach((o,k)=>{const c=t-DB-.6-k*.6,fase=c<0?-1:(c%1.8)/1.8;o.style.opacity=capa||fase<0?0:(1-fase)*cl((FECHO-t)/.6);o.style.transform='translateZ(18px) scale('+(fase<0?0:2+fase*14)+')'});
  // Texto de cada passo, cartão com a foto do material e fio que liga o texto à camada.
  $$('.passo').forEach(e=>{const i=+e.dataset.i,a=ST+i*D+.25,b=i===5?FIM+.4:ST+(i+1)*D;fade(e,capa?0:janela(t,a,b),22);e.style.filter='blur('+(1-eo((t-a)/.6))*6+'px)'});
  const cardP=capa?0:janela(t,ST+.4,FIM+.4,.8),card=$('#card');card.style.opacity=cardP;card.style.clipPath='inset('+(1-eo((t-ST-.4)/1))*100+'% 0 0 0)';
  $$('#card .im').forEach(e=>{const i=+e.dataset.i,a=ST+i*D+.3;e.style.opacity=eo((t-a)/.7)*(i===5?1:cl((ST+(i+1)*D+.35-t)/.4));e.style.transform='scale('+lerp(1.16,1.02,eio((t-a)/D))+')'});
  const cr=$('#cardrot');cr.textContent=ROT[at];cr.style.opacity=cardP*cl((t-ST-at*D-.5)/.4)*(at===5?1:cl((ST+(at+1)*D-t)/.3));
  if(!capa&&t>ST&&t<FIM+.3){const an=$$('.camada')[at].querySelector('.ancora').getBoundingClientRect(),x2=an.left,y2=an.top;
    const h2=$$('.passo')[at].querySelector('h2').getBoundingClientRect(),x1=Math.min(h2.right+40,860),y1=h2.top+h2.height/2;
    const d=eo((t-ST-at*D-.7)/.6)*(at===5?cl((FIM+.3-t)/.3):cl((ST+(at+1)*D-t)/.3));
    $('#fio').setAttribute('x1',x1);$('#fio').setAttribute('y1',y1);$('#fio').setAttribute('x2',lerp(x1,x2,d));$('#fio').setAttribute('y2',lerp(y1,y2,d));
    for(const s of ['#ponto','#anel']){$(s).setAttribute('cx',x2);$(s).setAttribute('cy',y2)}
    $('#fios').style.opacity=1;$('#ponto').style.opacity=cl((d-.9)*10);$('#anel').style.opacity=cl((d-.9)*10)*(.45+.35*Math.sin(t*5));
  } else $('#fios').style.opacity=0;
  // Números
  fade($('#num1'),capa?0:janela(t,NUM,DB-.2));fade($('#num2'),capa?0:janela(t,NUM+2.4,DB-.2));
  $('#fnum').style.opacity=capa?0:janela(t,NUM+.6,DB-.2);
  $$('[data-conta]').forEach((e,i)=>{const g=capa?1:eio((t-NUM-.2-i*2.4)/1.6);e.textContent=num(e.dataset.conta*g,+e.dataset.casas)});
  // Régua de ruído
  fade($('#db'),capa?0:janela(t,DB,FECHO-.1));$('#fdb').style.opacity=capa?0:janela(t,DB+.8,FECHO-.1);
  $$('#db .linha').forEach((e,i)=>{const u=t-DB-.5-i*.25;fade(e,eo(u/.6),14);e.querySelector('.barra').style.transform='scaleX('+eio((u-.1)/1.1)+')'});
  fade($('#nota'),capa?0:eo((t-DB-2.6)/.6),10);
  // Fecho
  const fe=$('#fecho');linhas(fe,capa?-9:t-FECHO-.5,.13,1.1);fade(fe.querySelector('.txt'),capa?0:eo((t-FECHO-1.6)/.8),18);
  $('#marca').style.opacity=capa?1:Math.max(cl((INTRO-t)/.5)*eo((t-1.6)/.8),eo((t-FECHO-2.4)/.8));
};</script>`;

if (process.argv.includes('--amostras')) await amostras('10-laje-seca-steel-frame', html, ['capa', 2.5, 5.6, 6.5, 12, 24.2, 27, 33, 38, 42]);
else await exportarVideo('10-laje-seca-steel-frame', html, DURACAO);
