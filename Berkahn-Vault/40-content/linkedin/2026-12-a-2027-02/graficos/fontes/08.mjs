import sharp from 'sharp';
const out='Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos/08-preco-steel-frame-cub-incc-2023-2026.png';
const pts=[['jan/23',0,100.0,100.0],['jun/23',5,102.2,101.8],['dez/23',11,102.4,103.0],['jun/24',17,104.7,105.9],['dez/24',23,106.6,109.8],['jun/25',29,109.0,113.5],['dez/25',35,111.0,116.3],['jun/26',41,116.1,121.2],['nov/26',46,117.5,123.7]];
const F="Manrope, 'Segoe UI', Arial, sans-serif";
const X0=150,X1=830,Y0=1060,Y1=430,ymin=95,ymax=125;
const x=m=>X0+(X1-X0)*m/46, y=v=>Y0-(Y0-Y1)*(v-ymin)/(ymax-ymin);
const fmt=v=>v.toFixed(1).replace('.',',');
let s=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350"><rect width="1080" height="1350" fill="#fff"/>
<text x="70" y="120" font-family="${F}" font-size="58" font-weight="800" fill="#000">Custo da obra em SP subiu</text>
<text x="70" y="182" font-family="${F}" font-size="30" fill="#4D4D4D">Índice, base 100 = jan/2023. Coleta 11/12/2026</text>
<line x1="70" y1="290" x2="120" y2="290" stroke="#000" stroke-width="6"/><text x="135" y="300" font-family="${F}" font-size="30" fill="#000">CUB-SP (SindusCon-SP)</text>
<line x1="70" y1="345" x2="120" y2="345" stroke="#999" stroke-width="6" stroke-dasharray="12 8"/><text x="135" y="355" font-family="${F}" font-size="30" fill="#000">INCC-M (FGV)</text>`;
for(let v=95;v<=125;v+=5){s+=`<line x1="${X0}" y1="${y(v)}" x2="${X1}" y2="${y(v)}" stroke="#E5E5E5" stroke-width="2"/><text x="${X0-16}" y="${y(v)+10}" text-anchor="end" font-family="${F}" font-size="28" fill="#666">${v}</text>`;}
for(const [l,m] of [['jan/23',0],['jan/24',12],['jan/25',24],['jan/26',36],['nov/26',46]]) s+=`<text x="${x(m)}" y="${Y0+45}" text-anchor="middle" font-family="${F}" font-size="28" fill="#666">${l}</text>`;
const path=i=>pts.map((p,k)=>`${k?'L':'M'}${x(p[1]).toFixed(1)},${y(p[i]).toFixed(1)}`).join(' ');
s+=`<path d="${path(3)}" fill="none" stroke="#999" stroke-width="6" stroke-dasharray="14 9"/><path d="${path(2)}" fill="none" stroke="#000" stroke-width="6"/>`;
for(const p of pts){s+=`<circle cx="${x(p[1])}" cy="${y(p[3])}" r="7" fill="#999"/><circle cx="${x(p[1])}" cy="${y(p[2])}" r="7" fill="#000"/>`;}
const l=pts.at(-1);
s+=`<text x="${X1+20}" y="${y(l[3])+12}" font-family="${F}" font-size="38" font-weight="800" fill="#666">${fmt(l[3])}</text><text x="${X1+20}" y="${y(l[2])+12}" font-family="${F}" font-size="38" font-weight="800" fill="#000">${fmt(l[2])}</text>`;
s+=`<text x="70" y="1205" font-family="${F}" font-size="28" fill="#666">Fonte: SindusCon-SP (CUB global) e FGV INCC-M,</text>
<text x="70" y="1243" font-family="${F}" font-size="28" fill="#666">série SGS 192 do Banco Central. Até nov/2026.</text>
<text x="1010" y="1300" text-anchor="end" font-family="${F}" font-size="30" font-weight="700" fill="#000">berkahn.com.br</text></svg>`;
await sharp(Buffer.from(s)).png().toFile(out);console.log(out);
