// Sombreadores do renderizador de maquetes (cena3d.mjs): traçado de luz, filtro de ruído, soma de luzes e revelação.
// Peça: 0 caixa, 1 esfera, 2 cilindro, com giro opcional. Material: 0 fosco, 1 metal, 2 vidro fino, 3 emissor, 4 sólido transparente, 5 lâmpada, 6 chama (soma luz e deixa passar).
export const LARG = 512; // nós e peças por linha das texturas de dados
export const POR_PECA = 5, POR_MATERIAL = 4;

export const VERTICE = '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}';

export const TRACADO = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
uniform sampler2D uSoma,uSomaA,uSomaN,uNos,uPrim,uMat;uniform sampler2DArray uTex;
uniform int uN,uQuadro,uNL,uNP,uSaltos;uniform vec2 uRes;uniform vec3 uOlho,uAlvo;uniform float uAbre,uLente,uFoco,uTeto;uniform vec2 uDesvio;
uniform vec3 uCeuA,uCeuB,uFundo;uniform vec3 uLP[6],uLU[6],uLV[6],uLE[6];uniform vec4 uPC[32];uniform vec3 uPE[32];
layout(location=0) out vec4 sCor;layout(location=1) out vec4 sAlb;layout(location=2) out vec4 sNor;uint st;
float rnd(){st=st*747796405u+2891336453u;uint w=((st>>((st>>28u)+4u))^st)*277803737u;return float((w>>22u)^w)/4294967296.;}
vec4 no(int i,int k){return texelFetch(uNos,ivec2((i%${LARG})*2+k,i/${LARG}),0);}
vec4 pr(int i,int k){return texelFetch(uPrim,ivec2((i%${LARG})*${POR_PECA}+k,i/${LARG}),0);}
vec4 mt(int i,int k){return texelFetch(uMat,ivec2(k,i),0);}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 gq(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec3 gi(vec4 q,vec3 v){return gq(vec4(-q.xyz,q.w),v);}
vec3 sw(vec3 v,float e){return e<.5?v.yzx:(e<1.5?v.zxy:v);}
vec3 ws(vec3 v,float e){return e<.5?v.zxy:(e<1.5?v.yzx:v);}
struct Bate{float t;int p;vec3 n;};
// peça girada ou cilindro: o raio vai para o espaço da peça
void peca(int prim,vec3 o,vec3 d,inout Bate h){
  vec4 P0=pr(prim,0),P1=pr(prim,1),P2=pr(prim,2),P3=pr(prim,3),P4=pr(prim,4);vec3 lo=o,ld=d;
  if(P4.w>.5){lo=gi(P3,o-P4.xyz)+P4.xyz;ld=gi(P3,d);}
  float t=-1.;vec3 n=vec3(0);
  if(P1.w<.5){vec3 inv=1./ld,t0=(P0.xyz-lo)*inv,t1=(P1.xyz-lo)*inv,mn=min(t0,t1),mx=max(t0,t1);float a=max(max(mn.x,mn.y),mn.z),b=min(min(mx.x,mx.y),mx.z);
    if(b>=a&&a>1e-4){t=a;n=-sign(ld)*step(vec3(a)-1e-7,mn);}}
  else{vec3 c=(P0.xyz+P1.xyz)*.5,ro=sw(lo-c,P2.x),rd=sw(ld,P2.x),nn=vec3(0);float hh=sw(P1.xyz-P0.xyz,P2.x).z*.5,r=P2.y;
    float A=dot(rd.xy,rd.xy),B=dot(ro.xy,rd.xy),C=dot(ro.xy,ro.xy)-r*r,e=B*B-A*C;
    if(e>0.&&A>1e-12){float s=(-B-sqrt(e))/A;if(s>1e-4&&abs(ro.z+s*rd.z)<=hh){t=s;nn=vec3((ro.xy+s*rd.xy)/r,0.);}}
    if(abs(rd.z)>1e-9){float s=(-sign(rd.z)*hh-ro.z)/rd.z;vec2 q=ro.xy+s*rd.xy;if(s>1e-4&&dot(q,q)<=r*r&&(t<0.||s<t)){t=s;nn=vec3(0,0,-sign(rd.z));}}
    n=ws(nn,P2.x);}
  if(t>0.&&t<h.t){h.t=t;h.p=prim;h.n=P4.w>.5?gq(P3,n):n;}
}
void tracar(vec3 o,vec3 d,float tmax,bool sombra,out Bate h){
  vec3 inv=1./d;h.t=tmax;h.p=-1;h.n=vec3(0,0,1);int i=0;
  for(int k=0;k<8000;k++){if(i>=uN)break;
    vec4 A=no(i,0),B=no(i,1);vec3 t0=(A.xyz-o)*inv,t1=(B.xyz-o)*inv,mn=min(t0,t1),mx=max(t0,t1);
    float n=max(max(mn.x,mn.y),mn.z),f=min(min(mx.x,mx.y),mx.z);
    if(f>=max(n,0.)&&n<h.t){
      if(A.w>=0.){int cod=int(A.w),prim=cod>>3,cls=cod&3;
        if(!(sombra&&(cod&4)!=0)){
          if(cls==0){if(n>1e-4){h.t=n;h.p=prim;h.n=-sign(d)*step(vec3(n)-1e-7,mn);}}
          else if(cls==1){vec3 c=(A.xyz+B.xyz)*.5,q=o-c;float r=(B.x-A.x)*.5,b=dot(q,d),e=b*b-dot(q,q)+r*r;if(e>0.){float t=-b-sqrt(e);if(t>1e-4&&t<h.t){h.t=t;h.p=prim;h.n=normalize(o+d*t-c);}}}
          else peca(prim,o,d,h);
          if(sombra&&h.p>=0)return;}}
      i++;}
    else i=int(B.w);}
}
void base(vec3 n,out vec3 t,out vec3 b){t=normalize(abs(n.z)<.9?cross(vec3(0,0,1),n):cross(vec3(1,0,0),n));b=cross(n,t);}
vec3 cosseno(vec3 n){vec3 t,b;base(n,t,b);float u=rnd(),a=6.2831853*rnd(),r=sqrt(u);return normalize(t*r*cos(a)+b*r*sin(a)+n*sqrt(1.-u));}
vec3 ceu(vec3 d){return mix(uCeuA,uCeuB,smoothstep(-.1,.9,d.z));}
// coordenada da textura: por metro, em volta do cilindro ou a face inteira da peça
vec2 mapa(vec3 p,vec3 n,vec4 P0,vec4 P1,vec4 P2,float esc){vec3 a=abs(n);
  if(P2.z>2.5){vec3 s=(p-P0.xyz)/(P1.xyz-P0.xyz);vec2 f=a.z>.5?s.xy:(a.y>.5?s.xz:s.yz);f=vec2(f.x,1.-f.y);if(P2.z>3.5){f=(clamp(f,.006,.994)+vec2(mod(P2.w,4.),floor(P2.w/4.)))*.25;}return f;}
  if(P2.z>1.5){vec3 c=(P0.xyz+P1.xyz)*.5,q=sw(p-c,P2.x);float L=sw(P1.xyz-P0.xyz,P2.x).z;return vec2(q.z/L+.5,fract(atan(q.y,q.x)/6.2831853+P2.w));}
  vec2 uv=a.z>a.x&&a.z>a.y?p.xy:(a.y>a.x?p.xz:p.yz);if(P2.z>.5)uv=uv.yx;return uv/esc+P2.w*vec2(.731,.417);}
vec3 tex(vec2 uv,float c){return texture(uTex,vec3(uv,c)).rgb;}
vec3 luz(vec3 p,vec3 n){vec3 s=vec3(0);Bate h;
  if(uNL>0){int i=min(int(rnd()*float(uNL)),uNL-1);vec3 q=uLP[i]+uLU[i]*rnd()+uLV[i]*rnd(),v=q-p;float d2=dot(v,v),d=sqrt(d2);v/=d;vec3 c=cross(uLU[i],uLV[i]);float ar=length(c),cl=-dot(v,c/ar),cn=dot(v,n);
    if(cl>0.&&cn>0.){tracar(p,v,d-1e-3,true,h);if(h.p<0)s+=uLE[i]*cl*cn*ar/d2*float(uNL)/3.14159265;}}
  if(uNP>0){int i=min(int(rnd()*float(uNP)),uNP-1);vec3 q=uPC[i].xyz+(vec3(rnd(),rnd(),rnd())-.5)*uPC[i].w,v=q-p;float d2=dot(v,v),d=sqrt(d2);v/=d;float cn=dot(v,n);
    if(cn>0.){tracar(p,v,d-uPC[i].w*1.7,true,h);if(h.p<0)s+=uPE[i]*cn/max(d2,uPC[i].w*uPC[i].w)*float(uNP)/3.14159265;}}
  return s;}
float fres(float c,float e){float s2=(1.-c*c)*e*e;if(s2>=1.)return 1.;float t=sqrt(1.-s2),a=(e*c-t)/(e*c+t),b=(c-e*t)/(c+e*t);return .5*(a*a+b*b);}
// saída de dentro de um sólido transparente
void saida(int prim,vec3 o,vec3 d,out float t,out vec3 n){vec4 P0=pr(prim,0),P1=pr(prim,1),P2=pr(prim,2),P3=pr(prim,3),P4=pr(prim,4);vec3 lo=o,ld=d;if(P4.w>.5){lo=gi(P3,o-P4.xyz)+P4.xyz;ld=gi(P3,d);}vec3 c=(P0.xyz+P1.xyz)*.5;
  if(P1.w<.5){vec3 inv=1./ld,mx=max((P0.xyz-lo)*inv,(P1.xyz-lo)*inv);t=min(min(mx.x,mx.y),mx.z);n=sign(ld)*step(mx,vec3(t)+1e-7);}
  else if(P1.w<1.5){vec3 q=lo-c;float b=dot(q,ld),e=max(0.,b*b-dot(q,q)+P2.y*P2.y);t=-b+sqrt(e);n=normalize(q+ld*t);}
  else{vec3 ro=sw(lo-c,P2.x),rd=sw(ld,P2.x);float hh=sw(P1.xyz-P0.xyz,P2.x).z*.5,A=max(dot(rd.xy,rd.xy),1e-12),B=dot(ro.xy,rd.xy),C=dot(ro.xy,ro.xy)-P2.y*P2.y;
    float s=(-B+sqrt(max(0.,B*B-A*C)))/A,z=abs(rd.z)>1e-9?(sign(rd.z)*hh-ro.z)/rd.z:1e9;if(s<z){t=s;n=ws(vec3((ro.xy+s*rd.xy)/P2.y,0.),P2.x);}else{t=z;n=ws(vec3(0,0,sign(rd.z)),P2.x);}}
  t=max(t,1e-5);n=normalize(P4.w>.5?gq(P3,n):n);}
vec3 caminho(vec3 o,vec3 d,out vec3 gA,out vec4 gN){vec3 L=vec3(0),T=vec3(1);bool direto=true,visto=true,guia=false;gA=vec3(1);gN=vec4(0,0,0,500.);float longe=0.;
  for(int q=0;q<uSaltos;q++){Bate h;tracar(o,d,1e6,false,h);
    if(!visto)for(int i=0;i<uNL;i++){vec3 c=cross(uLU[i],uLV[i]);float ar=length(c);vec3 N=c/ar;float dn=dot(d,N);if(dn>=0.)continue;float t=dot(uLP[i]-o,N)/dn;if(t<=1e-4||t>=h.t)continue;
      vec3 r=o+d*t-uLP[i];float a=dot(r,uLU[i])/dot(uLU[i],uLU[i]),b=dot(r,uLV[i])/dot(uLV[i],uLV[i]);if(a>=0.&&a<=1.&&b>=0.&&b<=1.){if(direto)L+=min(T*uLE[i],vec3(uTeto));return L;}}
    if(h.p<0){L+=T*(visto?uFundo:ceu(d));break;}
    vec4 P0=pr(h.p,0),P1=pr(h.p,1),P2=pr(h.p,2),P4=pr(h.p,4);int m=int(P0.w);vec4 M0=mt(m,0),M1=mt(m,1),M2=mt(m,2),M3=mt(m,3);vec3 p=o+d*h.t,n=h.n;longe+=h.t;
    if(M0.w==6.){vec3 lq=P2.z>1.5?p:p-P4.xyz,nq=n;if(P4.w>.5){vec4 g=pr(h.p,3);lq=gi(g,p-P4.xyz)+P4.xyz;nq=gi(g,n);}vec3 br=M2.rgb*(M1.z>=0.?tex(mapa(lq,nq,P0,P1,P2,M1.w),M1.z):vec3(1));L+=visto?T*br:min(T*br,vec3(uTeto));float t;vec3 ne;saida(h.p,p-n*1e-5,d,t,ne);o=p+d*(t+2e-4);continue;}
    if(M0.w==4.){float e=M1.y,c=-dot(d,n),F=fres(c,1./e);
      if(rnd()<F){d=reflect(d,n);o=p+n*1e-4;visto=false;continue;}
      vec3 di=refract(d,n,1./e),sg=-log(max(M0.rgb,vec3(1e-3)))/M1.w;o=p-n*1e-4;bool saiu=false;
      for(int k=0;k<7;k++){float t;vec3 ne;saida(h.p,o,di,t,ne);L+=T*M2.rgb*t;T*=exp(-sg*t);vec3 ps=o+di*t,ex=refract(di,-ne,e);float Fs=fres(dot(di,ne),e);
        if(dot(ex,ex)<.5||rnd()<Fs){di=reflect(di,-ne);o=ps-ne*1e-4;}else{d=ex;o=ps+ne*1e-4;saiu=true;break;}}
      if(!saiu)break;continue;}
    vec4 Q=vec4(0,0,0,1);vec3 lp=P2.z>1.5?p:p-P4.xyz,ln=n;if(P4.w>.5){Q=pr(h.p,3);lp=gi(Q,p-P4.xyz)+P4.xyz;ln=gi(Q,n);}
    vec3 alb=M0.rgb,lg=ln;
    if(M1.z>=0.){vec2 uv=mapa(lp,lg,P0,P1,P2,M1.w);vec3 c=tex(uv,M1.z);alb*=c;
      if(M3.y>0.&&q<2){float e=.0022,l0=lum(c);vec2 gr=vec2(lum(tex(uv+vec2(e,0),M1.z))-l0,lum(tex(uv+vec2(0,e),M1.z))-l0)*M3.y;if(P2.z>.5&&P2.z<1.5)gr=gr.yx;vec3 a=abs(lg);
        ln=normalize(ln-(a.z>a.x&&a.z>a.y?vec3(gr,0):(a.y>a.x?vec3(gr.x,0,gr.y):vec3(0,gr))));}}
    alb*=1.+(fract(P2.w*7.77)-.5)*M2.w;
    if(P1.w<.5&&M3.x>0.){vec3 a=lp-P0.xyz,b=P1.xyz-lp,e=max(vec3(0),1.-min(a,b)/M3.x)*step(abs(lg),vec3(.5));ln=normalize(ln+sign(a-b)*e*e*.85);}
    n=P4.w>.5?gq(Q,ln):ln;if(dot(d,n)>-.03)n=h.n;
    if(M0.w==3.||M0.w==5.){if(!guia)gN=vec4(n,longe);vec3 br=M0.w==3.?M2.rgb*alb:M2.rgb;if(M0.w==3.||direto||visto)L+=visto?T*br:min(T*br,vec3(uTeto));break;}
    float c=clamp(-dot(d,n),0.,1.),F=M1.y+(1.-M1.y)*pow(1.-c,5.)*(1.-.75*M1.x);
    if(M0.w==2.){if(rnd()<F){d=reflect(d,n);o=p+n*1e-4;visto=false;direto=false;}else{float t;vec3 ne;saida(h.p,p-n*1e-5,d,t,ne);T*=alb;o=p+d*(t+2e-4);}continue;}
    if(!guia){guia=true;gA=max(alb,vec3(.02));gN=vec4(n,longe);}
    visto=false;bool metal=M0.w==1.;
    if(metal||rnd()<F){float a=M1.x*M1.x,u=rnd(),f=6.2831853*rnd(),ct=sqrt((1.-u)/(1.+(a*a-1.)*u)),se=sqrt(1.-ct*ct);vec3 t,b;base(n,t,b);vec3 hh=normalize(t*se*cos(f)+b*se*sin(f)+n*ct);
      vec3 r=reflect(d,hh);if(dot(r,h.n)<=0.)r=reflect(d,h.n);if(metal){T*=alb+(1.-alb)*pow(1.-c,5.);if(M1.x>.25)L+=T*luz(p+h.n*1e-4,normalize(n+r*1.5))*(1.-exp(-M1.x*2.))*.6;}d=r;direto=M1.x<=.25||!metal;}
    else{T*=alb;L+=min(T*luz(p+h.n*1e-4,n),vec3(uTeto));d=cosseno(n);if(dot(d,h.n)<=0.)d=reflect(d,h.n);direto=false;}
    o=p+h.n*1e-4;
    if(q>2){float s=clamp(max(T.r,max(T.g,T.b)),.05,.98);if(rnd()>s)break;T/=s;}}
  return min(L,vec3(uTeto*4.));}
void main(){st=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(uQuadro)*26699u+1u;for(int i=0;i<3;i++)rnd();
  vec2 j=vec2(rnd()+rnd()-1.,rnd()+rnd()-1.)*.75;vec2 uv=((gl_FragCoord.xy+j)/uRes*2.-1.)*vec2(uRes.x/uRes.y,1.)+uDesvio;
  vec3 f=normalize(uAlvo-uOlho),r=normalize(cross(f,vec3(0,0,1))),u=cross(r,f);vec3 d=normalize(f+(uv.x*r+uv.y*u)*uAbre);
  float a=6.2831853*rnd(),q=sqrt(rnd())*uLente;vec3 pf=uOlho+d*uFoco/dot(d,f),o=uOlho+(r*cos(a)+u*sin(a))*q;
  vec3 gA;vec4 gN;vec3 c=caminho(o,normalize(pf-o),gA,gN);float l=lum(c);ivec2 k=ivec2(gl_FragCoord.xy);
  sCor=texelFetch(uSoma,k,0)+vec4(c,1.);sAlb=texelFetch(uSomaA,k,0)+vec4(gA,l*l);sNor=texelFetch(uSomaN,k,0)+gN;}`;

/** Separa a luz da cor da superfície: o filtro alisa só a luz e a textura continua nítida. */
export const PREPARA = `#version 300 es
precision highp float;uniform sampler2D uSoma,uSomaA;out vec4 s;float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
void main(){ivec2 k=ivec2(gl_FragCoord.xy);vec4 c=texelFetch(uSoma,k,0),a=texelFetch(uSomaA,k,0);float n=max(c.a,1.);c/=n;a/=n;vec3 al=max(a.rgb,vec3(.04));float l=lum(c.rgb),la=lum(al);s=vec4(c.rgb/al,max(0.,a.a-l*l)/n/(la*la));}`;

/** Filtro à-trous guiado por normal, distância e variação medida da luz. */
export const FILTRO = `#version 300 es
precision highp float;uniform sampler2D uLuz,uSomaN,uSoma;uniform int uPasso;uniform float uForca;out vec4 s;
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec4 g(ivec2 p){return texelFetch(uSomaN,p,0)/max(texelFetch(uSoma,p,0).a,1.);}
void main(){ivec2 p=ivec2(gl_FragCoord.xy),R=textureSize(uLuz,0);vec4 c=texelFetch(uLuz,p,0),n=g(p);float nn=length(n.xyz);
  float v=0.,wv=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 q=clamp(p+ivec2(x,y),ivec2(0),R-1);float w=(x==0?2.:1.)*(y==0?2.:1.);v+=texelFetch(uLuz,q,0).a*w;wv+=w;}v/=wv;
  float l=lum(c.rgb),sl=uForca*sqrt(max(v,0.))+1e-4+l*.004;
  float dz=max(abs(g(min(p+ivec2(1,0),R-1)).w-g(max(p-ivec2(1,0),ivec2(0))).w),abs(g(min(p+ivec2(0,1),R-1)).w-g(max(p-ivec2(0,1),ivec2(0))).w))*.5;
  float K[3]=float[3](.375,.25,.0625);vec3 a=c.rgb*.140625;float w=.140625,av=c.a*.140625*.140625;vec3 nu=nn>.1?n.xyz/nn:vec3(0);
  for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){if(x==0&&y==0)continue;ivec2 q=p+ivec2(x,y)*uPasso;if(any(lessThan(q,ivec2(0)))||any(greaterThanEqual(q,R)))continue;
    vec4 cq=texelFetch(uLuz,q,0),nq=g(q);float lq=length(nq.xyz);if((lq>.1)!=(nn>.1))continue;
    float wn=nn>.1?pow(max(0.,dot(nu,nq.xyz/lq)),72.):1.,wz=exp(-abs(n.w-nq.w)/(dz*float(uPasso)*length(vec2(x,y))*1.2+.0015*n.w+1e-5)),wl=exp(-abs(l-lum(cq.rgb))/sl);
    float h=K[abs(x)]*K[abs(y)]*wn*wz*wl;a+=cq.rgb*h;av+=cq.a*h*h;w+=h;}
  s=vec4(a/w,av/(w*w));}`;

/** Devolve a cor da superfície à luz já filtrada. */
export const JUNTA = `#version 300 es
precision highp float;uniform sampler2D uLuz,uSomaA,uSoma;out vec4 s;
void main(){ivec2 k=ivec2(gl_FragCoord.xy);s=vec4(texelFetch(uLuz,k,0).rgb*max(texelFetch(uSomaA,k,0).rgb/max(texelFetch(uSoma,k,0).a,1.),vec3(.04)),1.);}`;

/** Soma grupos de luz já renderizados, cada um com o seu peso: acende e apaga luz sem traçar a cena de novo. */
export const MISTURA = `#version 300 es
precision highp float;precision highp sampler2DArray;uniform sampler2DArray uGrupos;uniform int uNG;uniform vec3 uPeso[40];out vec4 s;
void main(){ivec2 k=ivec2(gl_FragCoord.xy);vec3 c=vec3(0);for(int i=0;i<uNG;i++)c+=texelFetch(uGrupos,ivec3(k,i),0).rgb*uPeso[i];s=vec4(c,1.);}`;

export const REVELA = `#version 300 es
precision highp float;uniform sampler2D uAntes;uniform float uExp,uContraste,uTempo;out vec4 cor;
vec3 filme(vec3 x){x*=.6;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float ruido(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+uTempo*1.37)*43758.5453);}
void main(){vec4 a=texelFetch(uAntes,ivec2(gl_FragCoord.xy),0);vec3 c=filme(a.rgb/a.w*uExp);c=mix(12.92*c,1.055*pow(max(c,vec3(1e-6)),vec3(1./2.4))-.055,step(.0031308,c));c=mix(vec3(.5),c,uContraste);
  cor=vec4(clamp(c+(ruido(gl_FragCoord.xy)-.5)/255.,0.,1.),1.);}`;
