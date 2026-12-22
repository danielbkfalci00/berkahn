import { exportar } from './base.mjs';
// 18 simulações de intensidade crescente; as três últimas chegaram ao nível MCE (artigo do blog).
const N = 18, MCE = 3, L = 6, Q = 118, G = 34;
const quadros = Array.from({ length: N }, (_, i) => `<i class="q${i >= N - MCE ? ' mce' : ''}" style="left:${(i % L) * (Q + G)}px;top:${Math.floor(i / L) * (Q + G)}px"></i>`).join('');
await exportar('25-steel-frame-terremoto-teste-cfs10', {
  titulo: ['10 andares,', '18 terremotos'],
  subtitulo: 'Perfis de aço formados a frio,<br>a família do Light Steel<br>Frame. UC San Diego, 2025',
  fonteDados: 'UC San Diego e Johns Hopkins University, teste CFS10 na mesa vibratória LHPOST6,<br>junho de 2025. MCE: maior sismo considerado pela norma americana.',
  fonteLonga: true,
  css: `.grade{top:120px;height:${3 * Q + 2 * G}px}.grade i{position:absolute;width:${Q}px;height:${Q}px;border:3px solid #8C8C8C}
.grade i.mce{background:#000;border-color:#000}.leg{top:${120 + 3 * Q + 2 * G + 56}px}.leg p{display:flex;align-items:center;gap:22px;font-size:36px;font-weight:600;letter-spacing:-.035em;margin-bottom:18px}
.leg p span{display:inline-block;width:34px;height:34px;border:3px solid #8C8C8C;flex:none}.leg p.m span{background:#000;border-color:#000}.leg p strong{font-weight:inherit}.leg p em{font-style:normal;color:#666;font-weight:500}`,
  corpo: `<div class="dir grade">${quadros}</div><div class="dir leg"><p class="m"><span></span><strong>3 no nível máximo <em>(MCE)</em></strong></p><p><span></span>15 abaixo do máximo</p></div>`,
  seek: `(t,k)=>{todos('.grade i').forEach((e,i)=>{const g=sai((t-i*.06)/.45);e.style.opacity=g*k;e.style.transform='scale('+(.6+.4*g)+')'});
    todos('.leg p').forEach((e,i)=>{const g=sai((t-1.1-i*.15)/.6);e.style.opacity=g*k;e.style.transform='translateY('+(1-g)*14+'px)'});
    todos('.fonte').forEach(e=>e.style.opacity=sai((t-1.3)/.8)*k)}`,
}, 2.2);
