// Fumaça e fogo simulados na placa de vídeo, para os vídeos 24 (fogo) e 29 (vento). Grava uma sequência de JPEGs em maquetes/.quadros/<nome>/.
// Fluido incompressível em grade: advecção de MacCormack, pressão por Jacobi, obstáculo por máscara. Velocidade em alturas de quadro por segundo, y para cima.
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CHROME } from './base.mjs';
import { QUADROS } from './cena3d.mjs';

const CAB = `#version 300 es
precision highp float;in vec2 uv;out vec4 s;uniform vec2 uPx;uniform float uAsp,uDt,uT;
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ruido(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const SOMBRA = {
  vertice: '#version 300 es\nout vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}',
  leva: CAB + 'uniform sampler2D uQ,uV;uniform float uSinal,uPerde;void main(){vec2 v=texture(uV,uv).xy*uDt*uSinal;s=texture(uQ,uv-vec2(v.x/uAsp,v.y))*uPerde;}',
  corrige: CAB + `uniform sampler2D uQ,uF,uB,uV;uniform float uPerde;void main(){vec2 v=texture(uV,uv).xy*uDt;vec2 p=uv-vec2(v.x/uAsp,v.y);vec4 q=texture(uF,uv)+.5*(texture(uQ,uv)-texture(uB,uv));
vec2 k=(floor(p/uPx-.5)+.5)*uPx;vec4 a=texture(uQ,k),b=texture(uQ,k+vec2(uPx.x,0)),c=texture(uQ,k+vec2(0,uPx.y)),d=texture(uQ,k+uPx);s=clamp(q,min(min(a,b),min(c,d)),max(max(a,b),max(c,d)))*uPerde;}`,
  forca: CAB + `uniform sampler2D uV,uD,uO;uniform float uSobe,uVento,uGira,uSolo,uAberto;void main(){vec4 v=texture(uV,uv);
float L=texture(uV,uv-vec2(uPx.x,0)).z,R=texture(uV,uv+vec2(uPx.x,0)).z,B=texture(uV,uv-vec2(0,uPx.y)).z,T=texture(uV,uv+vec2(0,uPx.y)).z;vec2 g=vec2(abs(R)-abs(L),abs(T)-abs(B));g/=length(g)+1e-4;v.xy+=uGira*uDt*v.z*vec2(g.y,-g.x);
v.y+=uSobe*texture(uD,uv).x*uDt;if(uAberto>0.){float b=min(min(uv.x,1.-uv.x),1.-uv.y);v.xy*=1.-uDt*(1.1+9.*smoothstep(.16,.0,b));v.xy+=uDt*uAberto*(vec2(ruido(vec3(uv*vec2(5.,4.),uT*1.1)),ruido(vec3(uv*vec2(5.,4.)+31.,uT*1.1)))-.5)*vec2(1.,.3);}
if(uVento>0.){float a=max(0.,uv.y-uSolo)/(1.-uSolo),u=uVento*pow(a+.02,.16);if(uv.x<.012)v.xy=vec2(u*(1.+.04*(ruido(vec3(uv*9.,uT*2.))-.5)),0.);}
if(texture(uO,uv).x>.5)v.xy=vec2(0);s=vec4(v.xy,0,1);}`,
  giro: CAB + 'uniform sampler2D uV;void main(){vec4 v=texture(uV,uv);float L=texture(uV,uv-vec2(uPx.x,0)).y,R=texture(uV,uv+vec2(uPx.x,0)).y,B=texture(uV,uv-vec2(0,uPx.y)).x,T=texture(uV,uv+vec2(0,uPx.y)).x;s=vec4(v.xy,(R-L-T+B)*.5/uPx.y,1);}',
  diverge: CAB + `uniform sampler2D uV,uO;uniform float uVento,uSolo;vec2 q(vec2 p){return texture(uO,p).x>.5?vec2(0):texture(uV,p).xy;}void main(){float L=q(uv-vec2(uPx.x,0)).x,R=q(uv+vec2(uPx.x,0)).x,B=q(uv-vec2(0,uPx.y)).y,T=q(uv+vec2(0,uPx.y)).y;if(uv.y<uPx.y)B=0.;if(uVento>0.){if(uv.x<uPx.x)L=uVento*pow(max(0.,uv.y-uSolo)/(1.-uSolo)+.02,.16);if(uv.y>1.-uPx.y)T=0.;}s=vec4((R-L+T-B)*.5/uPx.y,0,0,1);}`,
  pressao: CAB + `uniform sampler2D uP,uDiv,uO;uniform float uAberto;float q(vec2 p,float c){return texture(uO,p).x>.5?c:texture(uP,p).x;}void main(){float c=texture(uP,uv).x;s=vec4((q(uv-vec2(uPx.x,0),c)+q(uv+vec2(uPx.x,0),c)+q(uv-vec2(0,uPx.y),c)+q(uv+vec2(0,uPx.y),c)-texture(uDiv,uv).x*uPx.y*uPx.y)*.25,0,0,1);if(uv.x>1.-uPx.x||(uAberto>0.&&(uv.x<uPx.x||uv.y>1.-uPx.y)))s=vec4(0,0,0,1);}`,
  projeta: CAB + `uniform sampler2D uP,uV,uO;float q(vec2 p,float c){return texture(uO,p).x>.5?c:texture(uP,p).x;}void main(){float c=texture(uP,uv).x;vec2 v=texture(uV,uv).xy-vec2(q(uv+vec2(uPx.x,0),c)-q(uv-vec2(uPx.x,0),c),q(uv+vec2(0,uPx.y),c)-q(uv-vec2(0,uPx.y),c))*.5/uPx.y;if(texture(uO,uv).x>.5)v=vec2(0);if(uv.y<uPx.y)v.y=max(v.y,0.);s=vec4(v,0,1);}`,
  fumaca: CAB + `uniform sampler2D uD,uO;uniform float uFios,uGrosso,uDe,uAte;void main(){vec4 d=texture(uD,uv);if(uv.x<.012){float k=(uv.y-uDe)/(uAte-uDe)*uFios,f=fract(k)-.5,i=floor(k);float g=uGrosso*(.8+.4*ruido(vec3(i*7.,uT*.8,0)));d.x=(k>0.&&k<uFios)?smoothstep(g,g*.35,abs(f))*(.72+.28*ruido(vec3(i,uT*2.4,3.))):0.;}if(texture(uO,uv).x>.5)d.x=0.;s=vec4(d.x,0,0,1);}`,
  chama: CAB + `uniform sampler2D uD,uO;uniform float uDe,uAte,uForte;void main(){vec4 d=texture(uD,uv);float x=(uv.x-uDe)/(uAte-uDe);float n=ruido(vec3(uv.x*7.,uT*1.5,1.))*.6+ruido(vec3(uv.x*17.,uT*3.4,7.))*.4;float b=smoothstep(0.,.12,x)*smoothstep(1.,.86,x)*smoothstep(.035,.0,uv.y-.012);
d.x=max(d.x-uDt*(.2+.34*d.x*d.x+.22*step(d.x,.3)),0.);d.x=max(d.x,b*uForte*smoothstep(.34,.72,n)*1.25);s=vec4(min(d.x,1.4),0,0,1);}`,
  veFumaca: CAB + 'uniform sampler2D uD;uniform float uGanho;void main(){float d=texture(uD,uv).x;s=vec4(vec3(1.-exp(-d*uGanho)),1);}',
  veChama: CAB + 'uniform sampler2D uD;uniform float uGanho;void main(){float t=0.,w=0.;for(int y=-4;y<=4;y++)for(int x=-3;x<=3;x++){float k=exp(-float(x*x)/5.-float(y*y)/9.);t+=k*texture(uD,uv+vec2(x,y)*uPx*2.1).x;w+=k;}t*=uGanho/w;vec3 c=vec3(pow(smoothstep(.06,.95,t),1.25),pow(smoothstep(.1,1.25,t),1.55)*.6,pow(smoothstep(.45,1.5,t),2.)*.3);s=vec4(c,1);}',
};

async function iniciar({ w, h, escala, sombra, mascara }) {
  const tela = document.createElement('canvas'); tela.width = w; tela.height = h;
  const g = tela.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false }); g.getExtension('EXT_color_buffer_float'); g.getExtension('OES_texture_float_linear');
  const compila = (t, src) => { const x = g.createShader(t); g.shaderSource(x, src); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x) + src.slice(0, 60)); return x; };
  const P = Object.fromEntries(Object.entries(sombra).filter(([n]) => n !== 'vertice').map(([n, src]) => { const p = g.createProgram(); g.attachShader(p, compila(g.VERTEX_SHADER, sombra.vertice)); g.attachShader(p, compila(g.FRAGMENT_SHADER, src)); g.linkProgram(p); return [n, p]; }));
  const alvo = (tw, th) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, tw, th, 0, g.RGBA, g.HALF_FLOAT, null); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); g.clear(g.COLOR_BUFFER_BIT); return { t, f, w: tw, h: th }; };
  const vw = Math.round(w / escala), vh = Math.round(h / escala), par = (a, b) => ({ v: [alvo(a, b), alvo(a, b)], get de() { return this.v[0]; }, get para() { return this.v[1]; }, troca() { this.v.reverse(); } });
  const V = par(vw, vh), D = par(w, h), Pr = par(vw, vh), dv = alvo(vw, vh), a1 = alvo(w, h), a2 = alvo(w, h), b1 = alvo(vw, vh), b2 = alvo(vw, vh), O = alvo(vw, vh);
  { const im = new Image(); im.src = mascara; await im.decode(); const c = document.createElement('canvas'); c.width = vw; c.height = vh; const x = c.getContext('2d'); x.translate(0, vh); x.scale(1, -1); x.drawImage(im, 0, 0, vw, vh); g.bindTexture(g.TEXTURE_2D, O.t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.NEAREST); }
  let tempo = 0;
  const passa = (n, para, tex, val = {}) => {
    const p = P[n]; g.useProgram(p); g.bindFramebuffer(g.FRAMEBUFFER, para ? para.f : null); g.viewport(0, 0, para ? para.w : w, para ? para.h : h);
    Object.entries(tex).forEach(([k, t], i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t.t); g.uniform1i(g.getUniformLocation(p, k), i); });
    const base = para ? [1 / para.w, 1 / para.h] : [1 / w, 1 / h]; g.uniform2f(g.getUniformLocation(p, 'uPx'), ...(val.px ?? base)); g.uniform1f(g.getUniformLocation(p, 'uAsp'), w / h); g.uniform1f(g.getUniformLocation(p, 'uT'), tempo);
    for (const [k, v] of Object.entries(val)) if (k !== 'px') g.uniform1f(g.getUniformLocation(p, k), v);
    g.drawArrays(g.TRIANGLES, 0, 3);
  };
  window.passo = (o, n) => {
    for (let q = 0; q < n; q++) {
      const uDt = o.dt; tempo += uDt;
      passa('leva', b1, { uQ: V.de, uV: V.de }, { uDt, uSinal: 1, uPerde: 1 }); passa('leva', b2, { uQ: b1, uV: V.de }, { uDt, uSinal: -1, uPerde: 1 }); passa('corrige', V.para, { uQ: V.de, uF: b1, uB: b2, uV: V.de }, { uDt, uPerde: o.perdeV ?? 1 }); V.troca();
      passa('giro', V.para, { uV: V.de }); V.troca();
      passa('forca', V.para, { uV: V.de, uD: D.de, uO: O }, { uDt, uSobe: o.sobe ?? 0, uVento: o.vento ?? 0, uGira: o.gira ?? 0, uSolo: o.solo ?? 0, uAberto: o.aberto ?? 0 }); V.troca();
      passa('diverge', dv, { uV: V.de, uO: O }, { uVento: o.vento ?? 0, uSolo: o.solo ?? 0 });
      for (let i = 0; i < (o.jacobi ?? 40); i++) { passa('pressao', Pr.para, { uP: Pr.de, uDiv: dv, uO: O }, { uAberto: o.aberto ?? 0 }); Pr.troca(); }
      passa('projeta', V.para, { uP: Pr.de, uV: V.de, uO: O }); V.troca();
      passa('leva', a1, { uQ: D.de, uV: V.de }, { uDt, uSinal: 1, uPerde: 1 }); passa('leva', a2, { uQ: a1, uV: V.de }, { uDt, uSinal: -1, uPerde: 1 }); passa('corrige', D.para, { uQ: D.de, uF: a1, uB: a2, uV: V.de }, { uDt, uPerde: o.perde ?? 1 }); D.troca();
      passa(o.fonte, D.para, { uD: D.de, uO: O }, { uDt, uDe: o.de ?? 0, uAte: o.ate ?? 1, ...(o.fonte === 'fumaca' ? { uFios: o.fios ?? 16, uGrosso: o.grosso ?? 0.22 } : { uForte: o.forte ?? 1 }) }); D.troca();
    }
  };
  window.ver = o => { passa(o.fonte === 'fumaca' ? 'veFumaca' : 'veChama', null, { uD: D.de }, { uGanho: o.ganho ?? 1 }); return tela.toDataURL('image/jpeg', 0.94).split(',')[1]; };
}

/** regra(i) devolve os parâmetros do quadro i (vento, sobe, forte...). aquece: quadros simulados antes do primeiro. mascara: SVG com o obstáculo em branco. */
export async function simular(nome, { w, h, quadros, passos = 2, aquece = 90, escala = 4, mascara = '', regra }) {
  const pasta = join(QUADROS, nome), marca = createHash('sha1').update(JSON.stringify([SOMBRA, w, h, quadros, passos, aquece, escala, mascara, Array.from({ length: quadros }, (_, i) => regra(i))])).digest('hex'), arq = join(pasta, 'marca.txt');
  if (existsSync(arq) && readFileSync(arq, 'utf8') === marca) return pasta;
  mkdirSync(pasta, { recursive: true });
  const png = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#000"/>${mascara}</svg>`)).png().toBuffer();
  const nav = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 1800000, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), t0 = Date.now();
  try {
    const p = await nav.newPage();
    await p.evaluate(iniciar, { w, h, escala, sombra: SOMBRA, mascara: `data:image/png;base64,${png.toString('base64')}` });
    for (let i = 0; i < aquece; i += 10) await p.evaluate((o, n) => window.passo(o, n), regra(0), passos * 10);
    for (let i = 0; i < quadros; i++) { const b = await p.evaluate((o, n) => { window.passo(o, n); return window.ver(o); }, regra(i), passos); writeFileSync(join(pasta, `${String(i).padStart(4, '0')}.jpg`), Buffer.from(b, 'base64')); }
    writeFileSync(arq, marca);
    console.log(nome, quadros, 'quadros de fluido em', ((Date.now() - t0) / 60000).toFixed(1) + ' min');
  } finally {
    await nav.close();
  }
  return pasta;
}
