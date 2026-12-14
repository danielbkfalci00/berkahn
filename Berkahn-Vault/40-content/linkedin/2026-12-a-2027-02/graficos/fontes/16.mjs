import sharp from 'sharp';
const selic=[['2025-01-01',12.25],['2025-01-30',13.25],['2025-03-20',14.25],['2025-05-08',14.75],['2025-06-19',15.00],['2026-03-19',14.75],['2026-04-30',14.50],['2026-06-18',14.25],['2026-08-06',14.00],['2026-09-17',13.75]];
const END='2026-12-11';
const cred=[11.05,10.02,10.94,10.64,10.76,10.49,10.53,10.49,10.37,10.42,10.34,10.78,10.97,10.68,11.56,11.12,11.23,11.22,11.30,11.28,11.31,10.69];
const W=1080,H=1350,F="Manrope, 'Segoe UI', Arial, sans-serif";
const t=s=>Date.parse(s+'T00:00:00Z'),T0=t('2025-01-01'),T1=t(END);
const x0=120,x1=990,X=s=>x0+(x1-x0)*(t(s)-T0)/(T1-T0);
const ymin=9,ymax=16,yt=360,yb=1040,Y=v=>yb-(yb-yt)*(v-ymin)/(ymax-ymin);
const f=v=>v.toFixed(2).replace('.',',');
let g='';
for(let v=ymin;v<=ymax;v++) g+=`<line x1="${x0}" x2="${x1}" y1="${Y(v)}" y2="${Y(v)}" stroke="#E2E2E2" stroke-width="2"/><text x="${x0-14}" y="${Y(v)+10}" font-size="28" fill="#666" text-anchor="end">${v}</text>`;
for(const [s,l] of [['2025-01-01','jan/25'],['2025-07-01','jul/25'],['2026-01-01','jan/26'],['2026-07-01','jul/26'],['2026-12-01','dez/26']]) g+=`<line x1="${X(s)}" x2="${X(s)}" y1="${yb}" y2="${yb+10}" stroke="#666" stroke-width="2"/><text x="${X(s)}" y="${yb+48}" font-size="28" fill="#666" text-anchor="middle">${l}</text>`;
g+=`<line x1="${x0}" x2="${x1}" y1="${yb}" y2="${yb}" stroke="#666" stroke-width="2"/>`;
let p=`M${X(selic[0][0])},${Y(selic[0][1])}`;
for(let i=1;i<selic.length;i++) p+=` H${X(selic[i][0])} V${Y(selic[i][1])}`;
p+=` H${X(END)}`;
g+=`<path d="${p}" fill="none" stroke="#000" stroke-width="6"/>`;
const pts=cred.map((v,i)=>{const m=new Date(Date.UTC(2025,i,15)).toISOString().slice(0,10);return [X(m),Y(v)];});
g+=`<polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="#999" stroke-width="5"/>`;
g+=pts.map(([a,b])=>`<circle cx="${a}" cy="${b}" r="6" fill="#999"/>`).join('');
// labels
g+=`<text x="${X('2025-06-19')+10}" y="${Y(15)-18}" font-size="30" font-weight="800" fill="#000">15,00</text>`;
g+=`<text x="${X(END)}" y="${Y(13.75)-18}" font-size="30" font-weight="800" fill="#000" text-anchor="end">13,75</text>`;
g+=`<text x="${X('2025-01-01')+6}" y="${Y(12.25)+40}" font-size="28" font-weight="700" fill="#000">12,25</text>`;
const [lx,ly]=pts[pts.length-1];
g+=`<text x="${lx+12}" y="${ly+40}" font-size="30" font-weight="800" fill="#666">10,69</text>`;
g+=`<text x="${pts[14][0]}" y="${pts[14][1]-18}" font-size="28" font-weight="700" fill="#666" text-anchor="middle">11,56</text>`;
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="${F}">
<rect width="100%" height="100%" fill="#FFFFFF"/>
<text x="70" y="110" font-size="56" font-weight="800" fill="#000">Selic x juro do crédito imobiliário</text>
<text x="70" y="162" font-size="30" fill="#4D4D4D">Taxas em % ao ano, jan/2025 a dez/2026</text>
<line x1="70" x2="130" y1="236" y2="236" stroke="#000" stroke-width="6"/>
<text x="145" y="246" font-size="28" fill="#1A1A1A">Selic meta (Copom), até 11/12/2026</text>
<line x1="70" x2="130" y1="290" y2="290" stroke="#999" stroke-width="5"/><circle cx="100" cy="290" r="6" fill="#999"/>
<text x="145" y="300" font-size="28" fill="#1A1A1A">Crédito imobiliário PF, média mensal (até out/26)</text>
${g}
<text x="70" y="1160" font-size="28" fill="#4D4D4D">Dados até o Copom de dezembro/2026.</text>
<text x="70" y="1240" font-size="26" fill="#666">Fonte: Banco Central do Brasil, SGS séries 432</text>
<text x="70" y="1274" font-size="26" fill="#666">e 20774, consulta em 11/12/2026.</text>
<text x="1010" y="1300" font-size="30" font-weight="800" fill="#000" text-anchor="end">berkahn.com.br</text>
</svg>`;
await sharp(Buffer.from(svg)).png().toFile('Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos/16-selic-2027-financiamento-construcao.png');
