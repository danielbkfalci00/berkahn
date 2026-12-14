import sharp from 'sharp';
const out='Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos/06-construir-em-2027-vale-a-pena.png';
const selic=[['2024-01-01',11.75],['2024-02-01',11.25],['2024-03-21',10.75],['2024-05-09',10.5],['2024-09-19',10.75],['2024-11-07',11.25],['2024-12-12',12.25],['2025-01-30',13.25],['2025-03-20',14.25],['2025-05-08',14.75],['2025-06-19',15],['2026-03-19',14.75],['2026-04-30',14.5],['2026-06-18',14.25],['2026-08-06',14],['2026-09-17',13.75]];
const incc=[3.25,3.23,3.30,3.48,3.68,3.76,4.41,4.83,5.22,5.71,6.07,6.33,6.84,7.17,7.32,7.52,7.16,7.20,7.43,7.49,7.07,6.58,6.41,6.09,6.01,5.83,5.80,6.28,6.82,6.70,6.40,6.55,6.60,6.75,6.77];
const F="Manrope, 'Segoe UI', Arial, sans-serif";
const D0=Date.UTC(2024,0,1),DE=Date.UTC(2026,11,11);
const X0=130,X1=830,Y0=1060,Y1=430,ymax=16;
const dx=t=>X0+(X1-X0)*(t-D0)/(DE-D0), y=v=>Y0-(Y0-Y1)*v/ymax;
const d=s=>Date.parse(s+'T00:00:00Z'), fmt=v=>v.toFixed(2).replace('.',',');
let s=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350"><rect width="1080" height="1350" fill="#fff"/>
<text x="70" y="120" font-family="${F}" font-size="58" font-weight="800" fill="#000">Juro alto, obra mais cara</text>
<text x="70" y="182" font-family="${F}" font-size="30" fill="#4D4D4D">% ao ano. Selic meta e INCC-M em 12 meses</text>
<line x1="70" y1="290" x2="120" y2="290" stroke="#000" stroke-width="6"/><text x="135" y="300" font-family="${F}" font-size="30" fill="#000">Selic meta (Copom)</text>
<line x1="70" y1="345" x2="120" y2="345" stroke="#999" stroke-width="6" stroke-dasharray="12 8"/><text x="135" y="355" font-family="${F}" font-size="30" fill="#000">INCC-M acumulado em 12 meses (FGV)</text>`;
for(let v=0;v<=16;v+=4){s+=`<line x1="${X0}" y1="${y(v)}" x2="${X1}" y2="${y(v)}" stroke="${v?'#E5E5E5':'#999'}" stroke-width="2"/><text x="${X0-16}" y="${y(v)+10}" text-anchor="end" font-family="${F}" font-size="28" fill="#666">${v}</text>`;}
for(const [l,t] of [['jan/24','2024-01-01'],['jan/25','2025-01-01'],['jan/26','2026-01-01'],['dez/26','2026-12-11']]) s+=`<text x="${dx(d(t))}" y="${Y0+45}" text-anchor="middle" font-family="${F}" font-size="28" fill="#666">${l}</text>`;
let p=`M${dx(D0)},${y(selic[0][1])}`;
for(let i=1;i<selic.length;i++){const X=dx(d(selic[i][0]));p+=` H${X.toFixed(1)} V${y(selic[i][1]).toFixed(1)}`;}
p+=` H${X1}`;
const ip=incc.map((v,i)=>{const t=Date.UTC(2024,i,15);return `${i?'L':'M'}${dx(t).toFixed(1)},${y(v).toFixed(1)}`}).join(' ');
s+=`<path d="${ip}" fill="none" stroke="#999" stroke-width="6" stroke-dasharray="14 9"/><path d="${p}" fill="none" stroke="#000" stroke-width="6"/>`;
const tL=Date.UTC(2025,5,19);
s+=`<circle cx="${dx(tL)}" cy="${y(15)}" r="8" fill="#000"/><text x="${dx(tL)}" y="${y(15)-22}" text-anchor="middle" font-family="${F}" font-size="32" font-weight="800" fill="#000">15,00</text>`;
const tI=Date.UTC(2026,10,15);
s+=`<circle cx="${X1}" cy="${y(13.75)}" r="8" fill="#000"/><text x="${X1+18}" y="${y(13.75)+12}" font-family="${F}" font-size="36" font-weight="800" fill="#000">13,75</text>`;
s+=`<circle cx="${dx(tI)}" cy="${y(6.77)}" r="8" fill="#999"/><text x="${X1+18}" y="${y(6.77)+12}" font-family="${F}" font-size="36" font-weight="800" fill="#666">6,77</text>`;
s+=`<text x="70" y="1190" font-family="${F}" font-size="28" fill="#666">Fonte: Banco Central, SGS 432 (Selic meta, até 09/12/2026)</text>
<text x="70" y="1228" font-family="${F}" font-size="28" fill="#666">e FGV INCC-M via SGS 7456 (12 meses até nov/2026).</text>
<text x="1010" y="1300" text-anchor="end" font-family="${F}" font-size="30" font-weight="700" fill="#000">berkahn.com.br</text></svg>`;
await sharp(Buffer.from(s)).png().toFile(out);console.log(out);
