import sharp from 'sharp';
const m=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
const v=[292.1,257.7,229.1,87.0,66.3,59.7,48.4,32.3,83.3,127.2,143.9,231.3];
const W=1080,H=1350,F="Manrope, 'Segoe UI', Arial, sans-serif";
const x0=120,x1=1020,y0=1050,yT=420,vmax=300;
const Y=a=>y0-(y0-yT)*a/vmax, bw=(x1-x0)/12, fmt=a=>a.toFixed(1).replace('.',',');
const wet=new Set([0,1,11]);
let g='';
for(let a=0;a<=300;a+=100) g+=`<line x1="${x0}" x2="${x1}" y1="${Y(a)}" y2="${Y(a)}" stroke="#E5E5E5" stroke-width="2"/><text x="${x0-14}" y="${Y(a)+10}" font-size="28" fill="#666" text-anchor="end">${a}</text>`;
v.forEach((a,i)=>{const cx=x0+bw*i+bw/2,c=wet.has(i)?'#000':'#999';
g+=`<rect x="${cx-30}" y="${Y(a)}" width="60" height="${y0-Y(a)}" fill="${c}"/>`;
g+=`<text transform="translate(${cx+10},${Y(a)-14}) rotate(-90)" font-size="28" font-weight="700" fill="${wet.has(i)?'#000':'#666'}">${fmt(a)}</text>`;
g+=`<text x="${cx}" y="${y0+44}" font-size="28" fill="#4D4D4D" text-anchor="middle">${m[i]}</text>`;});
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="${F}">
<rect width="100%" height="100%" fill="#FFFFFF"/>
<text x="70" y="120" font-size="56" font-weight="800" fill="#000">Quanto chove em São Paulo</text>
<text x="70" y="172" font-size="30" fill="#4D4D4D">Precipitação normal mensal, em mm (1991 a 2020)</text>
<text x="70" y="214" font-size="30" fill="#4D4D4D">Dez, jan e fev em destaque. Ano: 1.658,3 mm</text>
<text x="70" y="262" font-size="30" font-weight="700" fill="#000">Jan + fev = 549,8 mm, um terço do ano</text>
${g}
<line x1="${x0}" x2="${x1}" y1="${y0}" y2="${y0}" stroke="#1A1A1A" stroke-width="2"/>
<text x="70" y="1180" font-size="28" fill="#666">Fonte: INMET, normal climatológica 1991 a 2020,</text>
<text x="70" y="1216" font-size="28" fill="#666">estação Mirante de Santana (83781), São Paulo.</text>
<text x="1010" y="1290" font-size="30" font-weight="800" fill="#000" text-anchor="end">berkahn.com.br</text>
</svg>`;
await sharp(Buffer.from(svg)).png().toFile('Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos/18-obra-epoca-de-chuva-steel-frame.png');
