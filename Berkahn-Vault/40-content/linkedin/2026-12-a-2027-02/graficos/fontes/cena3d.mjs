// Renderizador de maquete para os carrosséis: traça a luz de verdade (path tracing) na placa de vídeo, pelo Chrome.
// A cena é uma lista de caixas, esferas e luzes retangulares, em metros, com z para cima. Rodar da raiz do repositório.
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { CHROME } from './base.mjs';

const LARG = 512; // nós por linha na textura da árvore

/** Árvore de volumes sem pilha: em pré-ordem, cada nó sabe para onde pular quando o raio não o toca. */
function arvore(prims) {
  const nos = [];
  const limites = ids => ids.reduce((b, i) => ({ a: b.a.map((v, k) => Math.min(v, prims[i].a[k])), b: b.b.map((v, k) => Math.max(v, prims[i].b[k])) }), { a: [1e9, 1e9, 1e9], b: [-1e9, -1e9, -1e9] });
  const montar = ids => {
    const eu = nos.length, l = limites(ids);
    nos.push({ ...l, prim: ids.length === 1 ? ids[0] : -1, pula: 0 });
    if (ids.length > 1) {
      const c = ids.map(i => prims[i].a.map((v, k) => v + prims[i].b[k]));
      const vao = [0, 1, 2].map(k => Math.max(...c.map(q => q[k])) - Math.min(...c.map(q => q[k])));
      const eixo = vao.indexOf(Math.max(...vao));
      const ord = [...ids].sort((p, q) => prims[p].a[eixo] + prims[p].b[eixo] - prims[q].a[eixo] - prims[q].b[eixo]);
      montar(ord.slice(0, ord.length >> 1));
      montar(ord.slice(ord.length >> 1));
    }
    nos[eu].pula = nos.length;
  };
  montar(prims.map((_, i) => i));
  return nos;
}

const SOMBREADOR = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
uniform sampler2D uAntes,uNos,uPrim,uMat;uniform sampler2DArray uTex;
uniform int uN,uQuadro,uNL;uniform vec2 uRes;uniform vec3 uOlho,uAlvo;uniform float uAbre,uLente,uFoco,uTeto;uniform vec2 uDesvio;
uniform vec3 uCeuA,uCeuB,uFundo;uniform vec3 uLP[6],uLU[6],uLV[6],uLE[6];
out vec4 cor;uint st;
float rnd(){st=st*747796405u+2891336453u;uint w=((st>>((st>>28u)+4u))^st)*277803737u;return float((w>>22u)^w)/4294967296.;}
vec4 no(int i,int k){return texelFetch(uNos,ivec2((i%${LARG})*2+k,i/${LARG}),0);}
vec4 pr(int i,int k){return texelFetch(uPrim,ivec2((i%${LARG})*3+k,i/${LARG}),0);}
vec4 mt(int i,int k){return texelFetch(uMat,ivec2(k,i),0);}
struct Bate{float t;int p;vec3 n;};
void tracar(vec3 o,vec3 d,float tmax,bool sombra,out Bate h){
  vec3 inv=1./d;h.t=tmax;h.p=-1;int i=0;
  for(int k=0;k<6000;k++){if(i>=uN)break;
    vec4 A=no(i,0),B=no(i,1);vec3 t0=(A.xyz-o)*inv,t1=(B.xyz-o)*inv,mn=min(t0,t1),mx=max(t0,t1);
    float n=max(max(mn.x,mn.y),mn.z),f=min(min(mx.x,mx.y),mx.z);int prim=int(A.w);
    if(f>=max(n,0.)&&n<h.t){
      if(prim>=0){vec4 P=pr(prim,2);
        if(P.x>.5){vec3 c=(A.xyz+B.xyz)*.5;float r=P.y;vec3 q=o-c;float b=dot(q,d),e=b*b-dot(q,q)+r*r;if(e>0.){float t=-b-sqrt(e);if(t>1e-4&&t<h.t){h.t=t;h.p=prim;h.n=normalize(o+d*t-c);}}}
        else if(n>1e-4){if(sombra&&mt(int(pr(prim,0).w),0).w==2.){}else{h.t=n;h.p=prim;h.n=-sign(d)*step(vec3(n)-1e-7,mn);if(sombra)return;}}}
      i++;}
    else i=int(B.w);}
}
void base(vec3 n,out vec3 t,out vec3 b){t=normalize(abs(n.z)<.9?cross(vec3(0,0,1),n):cross(vec3(1,0,0),n));b=cross(n,t);}
vec3 cosseno(vec3 n){vec3 t,b;base(n,t,b);float u=rnd(),a=6.2831853*rnd(),r=sqrt(u);return normalize(t*r*cos(a)+b*r*sin(a)+n*sqrt(1.-u));}
vec3 ceu(vec3 d){return mix(uCeuA,uCeuB,smoothstep(-.1,.9,d.z));}
vec3 textura(vec3 p,vec3 n,vec4 P,vec4 M){vec3 a=abs(n);vec2 uv=a.z>.5?p.xy:(a.y>.5?p.xz:p.yz);if(P.z>.5)uv=uv.yx;uv=uv/M.w+P.w*vec2(.731,.417);
  return texture(uTex,vec3(uv,M.z)).rgb;}
vec3 luz(vec3 p,vec3 n){vec3 s=vec3(0);if(uNL==0)return s;int i=min(int(rnd()*float(uNL)),uNL-1);
  vec3 q=uLP[i]+uLU[i]*rnd()+uLV[i]*rnd(),v=q-p;float d2=dot(v,v),d=sqrt(d2);v/=d;vec3 c=cross(uLU[i],uLV[i]);float ar=length(c);float cl=-dot(v,c/ar),cn=dot(v,n);
  if(cl<=0.||cn<=0.)return s;Bate h;tracar(p,v,d-1e-3,true,h);if(h.p>=0)return s;return uLE[i]*cl*cn*ar/d2*float(uNL)/3.14159265;}
vec3 caminho(vec3 o,vec3 d){vec3 L=vec3(0),T=vec3(1);bool direto=true,visto=true;
  for(int q=0;q<9;q++){Bate h;tracar(o,d,1e6,false,h);
    if(!visto)for(int i=0;i<uNL;i++){vec3 c=cross(uLU[i],uLV[i]);float ar=length(c);vec3 N=c/ar;float dn=dot(d,N);if(dn>=0.)continue;float t=dot(uLP[i]-o,N)/dn;if(t<=1e-4||t>=h.t)continue;
      vec3 r=o+d*t-uLP[i];float a=dot(r,uLU[i])/dot(uLU[i],uLU[i]),b=dot(r,uLV[i])/dot(uLV[i],uLV[i]);if(a>=0.&&a<=1.&&b>=0.&&b<=1.){if(direto)L+=min(T*uLE[i],vec3(uTeto));return L;}}
    if(h.p<0){L+=T*(visto?uFundo:ceu(d));break;}
    vec4 A=pr(h.p,0),P=pr(h.p,2);int m=int(A.w);vec4 M0=mt(m,0),M1=mt(m,1),M2=mt(m,2);vec3 p=o+d*h.t,n=h.n;
    vec3 alb=M0.rgb;if(M1.z>=0.)alb*=textura(p,n,P,M1);if(P.x<.5)alb*=1.+(fract(P.w*7.77)-.5)*M2.w;
    if(M0.w==3.){L+=T*M2.rgb;break;}
    float c=clamp(-dot(d,n),0.,1.),F=M1.y+(1.-M1.y)*pow(1.-c,5.)*(1.-.75*M1.x);
    if(M0.w==2.){vec3 B=pr(h.p,1).xyz;if(rnd()<F){d=reflect(d,n);o=p+n*1e-4;visto=false;direto=false;}else{vec3 inv=1./d,t0=(A.xyz-o)*inv,t1=(B-o)*inv,mx=max(t0,t1);float f=min(min(mx.x,mx.y),mx.z);T*=alb;o=o+d*(f+1e-4);}continue;}
    visto=false;bool metal=M0.w==1.;
    if(metal||rnd()<F){float a=M1.x*M1.x,u=rnd(),f=6.2831853*rnd(),ct=sqrt((1.-u)/(1.+(a*a-1.)*u)),se=sqrt(1.-ct*ct);vec3 t,b;base(n,t,b);vec3 hh=normalize(t*se*cos(f)+b*se*sin(f)+n*ct);
      vec3 r=reflect(d,hh);if(dot(r,n)<=0.)r=reflect(d,n);if(metal){T*=alb+(1.-alb)*pow(1.-c,5.);if(M1.x>.25){L+=T*luz(p+n*1e-4,normalize(n+r*1.5))*(1.-exp(-M1.x*2.))*.6;}}d=r;direto=M1.x<=.25||!metal;}
    else{T*=alb;vec3 e=luz(p+n*1e-4,n);L+=min(T*e,vec3(uTeto));d=cosseno(n);direto=false;}
    o=p+n*1e-4;
    if(q>2){float s=clamp(max(T.r,max(T.g,T.b)),.05,.98);if(rnd()>s)break;T/=s;}}
  return min(L,vec3(uTeto*4.));}
void main(){st=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(uQuadro)*26699u+1u;for(int i=0;i<3;i++)rnd();
  vec2 j=vec2(rnd()+rnd()-1.,rnd()+rnd()-1.)*.75;vec2 uv=((gl_FragCoord.xy+j)/uRes*2.-1.)*vec2(uRes.x/uRes.y,1.)+uDesvio;
  vec3 f=normalize(uAlvo-uOlho),r=normalize(cross(f,vec3(0,0,1))),u=cross(r,f);vec3 d=normalize(f+(uv.x*r+uv.y*u)*uAbre);
  float a=6.2831853*rnd(),q=sqrt(rnd())*uLente;vec3 pf=uOlho+d*uFoco/dot(d,f),o=uOlho+(r*cos(a)+u*sin(a))*q;
  cor=texelFetch(uAntes,ivec2(gl_FragCoord.xy),0)+vec4(caminho(o,normalize(pf-o)),1.);}`;

const REVELA = `#version 300 es
precision highp float;uniform sampler2D uAntes;uniform float uExp,uContraste;out vec4 cor;
vec3 filme(vec3 x){x*=.6;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec4 a=texelFetch(uAntes,ivec2(gl_FragCoord.xy),0);vec3 c=filme(a.rgb/a.w*uExp);c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));c=mix(vec3(.5),c,uContraste);cor=vec4(clamp(c,0.,1.),1.);}`;

/** Roda dentro do Chrome. Devolve um PNG em base64. */
async function render(c) {
  const tela = document.createElement('canvas');
  tela.width = c.w; tela.height = c.h;
  const g = tela.getContext('webgl2', { preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  if (!g || !g.getExtension('EXT_color_buffer_float')) throw new Error('sem WebGL2 com textura flutuante');
  g.getExtension('OES_texture_float_linear');
  const prog = fs => {
    const p = g.createProgram();
    for (const [t, s] of [[g.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}'], [g.FRAGMENT_SHADER, fs]]) {
      const sh = g.createShader(t); g.shaderSource(sh, s); g.compileShader(sh);
      if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(sh));
      g.attachShader(p, sh);
    }
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p));
    return p;
  };
  const dados = (v, w, h) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, w, h, 0, g.RGBA, g.FLOAT, v ? new Float32Array(v) : null); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.NEAREST); return t; };
  const nos = dados(c.nos, c.larg * 2, c.nos.length / (c.larg * 8)), prims = dados(c.prims, c.larg * 3, c.prims.length / (c.larg * 12)), mats = dados(c.mats, 3, c.mats.length / 12);
  const tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D_ARRAY, tex);
  const L = c.lado, niveis = 1; g.texStorage3D(g.TEXTURE_2D_ARRAY, niveis, g.SRGB8_ALPHA8, L, L, Math.max(1, c.texturas.length));
  for (const [i, src] of c.texturas.entries()) { const im = new Image(); im.src = src; await im.decode(); const cv = document.createElement('canvas'); cv.width = cv.height = L; cv.getContext('2d').drawImage(im, 0, 0, L, L); g.texSubImage3D(g.TEXTURE_2D_ARRAY, 0, 0, 0, i, L, L, 1, g.RGBA, g.UNSIGNED_BYTE, cv); }
  g.texParameteri(g.TEXTURE_2D_ARRAY, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D_ARRAY, g.TEXTURE_MAG_FILTER, g.LINEAR);
  for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D_ARRAY, k, g.MIRRORED_REPEAT);
  const alvos = [0, 1].map(() => { const t = dados(null, c.w, c.h), f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return { t, f }; });
  const P = prog(c.sombreador), R = prog(c.revela), u = n => g.getUniformLocation(P, n);
  g.viewport(0, 0, c.w, c.h); g.useProgram(P);
  const liga = (un, alvo, t, nome) => { g.activeTexture(g.TEXTURE0 + un); g.bindTexture(alvo, t); g.uniform1i(u(nome), un); };
  liga(1, g.TEXTURE_2D, nos, 'uNos'); liga(2, g.TEXTURE_2D, prims, 'uPrim'); liga(3, g.TEXTURE_2D, mats, 'uMat'); liga(4, g.TEXTURE_2D_ARRAY, tex, 'uTex');
  g.uniform1i(u('uAntes'), 0); g.uniform1i(u('uN'), c.n); g.uniform1i(u('uNL'), c.luzes.length); g.uniform2f(u('uRes'), c.w, c.h);
  g.uniform3fv(u('uOlho'), c.camera.olho); g.uniform3fv(u('uAlvo'), c.camera.alvo); g.uniform1f(u('uAbre'), Math.tan(c.camera.abre * Math.PI / 360)); g.uniform1f(u('uLente'), c.camera.lente ?? 0);
  g.uniform1f(u('uFoco'), c.camera.foco ?? Math.hypot(...c.camera.olho.map((v, i) => v - c.camera.alvo[i]))); g.uniform2fv(u('uDesvio'), c.camera.desvio ?? [0, 0]); g.uniform1f(u('uTeto'), c.teto ?? 12);
  g.uniform3fv(u('uCeuA'), c.ceu[0]); g.uniform3fv(u('uCeuB'), c.ceu[1]); g.uniform3fv(u('uFundo'), c.fundo ?? c.ceu[0]);
  if (c.luzes.length) for (const [n, k] of [['uLP', 'p'], ['uLU', 'u'], ['uLV', 'v'], ['uLE', 'e']]) g.uniform3fv(u(n), c.luzes.flatMap(l => l[k]));
  const px = new Uint8Array(4);
  g.enable(g.SCISSOR_TEST);
  const faixas = c.faixas ?? 4, t0 = performance.now();
  for (let q = 0; q < c.amostras; q++) {
    const de = alvos[q % 2], para = alvos[1 - q % 2];
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, de.t); g.uniform1i(u('uQuadro'), q + 1); g.bindFramebuffer(g.FRAMEBUFFER, para.f);
    for (let f = 0; f < faixas; f++) { const y0 = Math.floor(c.h * f / faixas), y1 = Math.floor(c.h * (f + 1) / faixas); g.scissor(0, y0, c.w, y1 - y0); g.drawArrays(g.TRIANGLES, 0, 3); g.flush(); }
    if (q % 4 === 3) { g.readPixels(0, 0, 1, 1, g.RGBA, g.FLOAT, new Float32Array(4)); await new Promise(r => setTimeout(r)); }
  }
  g.disable(g.SCISSOR_TEST); g.useProgram(R); g.bindFramebuffer(g.FRAMEBUFFER, null);
  g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, alvos[c.amostras % 2].t); g.uniform1i(g.getUniformLocation(R, 'uAntes'), 0); g.uniform1f(g.getUniformLocation(R, 'uExp'), c.exposicao ?? 1); g.uniform1f(g.getUniformLocation(R, 'uContraste'), c.contraste ?? 1);
  g.drawArrays(g.TRIANGLES, 0, 3); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px);
  return { png: tela.toDataURL('image/png').split(',')[1], seg: (performance.now() - t0) / 1000 };
}

/** Leva um ponto da cena para a página, em pixels, para escrever cota e rótulo no lugar certo. */
export function projetar({ olho, alvo, abre, desvio = [0, 0] }, p, w, h) {
  const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0), cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uni = a => a.map(v => v / Math.hypot(...a));
  const f = uni(sub(alvo, olho)), r = uni(cruz(f, [0, 0, 1])), u = cruz(r, f), d = sub(p, olho), z = dot(d, f), k = Math.tan(abre * Math.PI / 360);
  return [((dot(d, r) / z / k - desvio[0]) / (w / h) + 1) / 2 * w, (1 - (dot(d, u) / z / k - desvio[1])) / 2 * h];
}

/**
 * cena: { caixas: [{ a:[x,y,z], b:[x,y,z], m, gira?, uv? }], esferas: [{ c, r, m }], materiais: { nome: {...} }, texturas: { nome: arquivo ou Buffer },
 *         luzes: [{ p, u, v, e }], ceu: [[r,g,b] embaixo, [r,g,b] em cima], fundo: [r,g,b] que a câmera vê onde não há peça, camera: { olho, alvo, abre, lente?, foco?, desvio? }, w, h, amostras, exposicao?, contraste? }
 * material: { cor, tipo: 'fosco' | 'metal' | 'vidro' | 'luz', aspero, reflexo, textura?, escala?, varia?, brilha? }
 */
export async function renderizar(cenas) {
  const nav = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 3600000, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'] });
  try {
    for (const { arquivo, lado = 1024, ...cena } of cenas) {
      const nomesT = Object.keys(cena.texturas ?? {}), nomesM = Object.keys(cena.materiais), T = { fosco: 0, metal: 1, vidro: 2, luz: 3 };
      const prims = [...cena.caixas.map(q => ({ ...q, a: q.a.map((v, k) => Math.min(v, q.b[k])), b: q.b.map((v, k) => Math.max(v, q.a[k])) })), ...(cena.esferas ?? []).map(e => ({ ...e, a: e.c.map(v => v - e.r), b: e.c.map(v => v + e.r) }))];
      const nos = arvore(prims), enche = (v, passo) => { while (v.length % (LARG * passo)) v.push(0); return v; };
      const vN = enche(nos.flatMap(n => [...n.a, n.prim, ...n.b, n.pula]), 8);
      const vP = enche(prims.flatMap((q, i) => { const m = nomesM.indexOf(q.m); if (m < 0) throw new Error(`material sem definição: ${q.m}`); return [...q.a, m, ...q.b, 0, q.r ? 1 : 0, q.r ?? 0, q.gira ? 1 : 0, q.uv ?? (i * 0.6180339) % 1]; }), 12);
      const vM = nomesM.flatMap(n => { const m = cena.materiais[n]; return [...(m.cor ?? [1, 1, 1]), T[m.tipo ?? 'fosco'], m.aspero ?? 0.6, m.reflexo ?? 0.04, m.textura ? nomesT.indexOf(m.textura) : -1, m.escala ?? 1, ...(m.brilha ?? [0, 0, 0]), m.varia ?? 0]; });
      const texturas = await Promise.all(nomesT.map(async n => `data:image/jpeg;base64,${(await sharp(typeof cena.texturas[n] === 'string' ? readFileSync(cena.texturas[n]) : cena.texturas[n]).resize(lado, lado, { fit: 'cover' }).removeAlpha().jpeg({ quality: 93 }).toBuffer()).toString('base64')}`));
      const p = await nav.newPage();
      const r = await p.evaluate(render, { ...cena, lado, nos: vN, prims: vP, mats: vM, n: nos.length, larg: LARG, texturas, luzes: cena.luzes ?? [], sombreador: SOMBREADOR, revela: REVELA });
      await sharp(Buffer.from(r.png, "base64")).jpeg({ quality: 93, chromaSubsampling: "4:4:4" }).toFile(arquivo);
      console.log(arquivo.split(/[\\/]/).pop(), prims.length, 'peças,', cena.amostras, 'amostras,', r.seg.toFixed(0) + ' s');
      await p.close();
    }
  } finally {
    await nav.close();
  }
}
