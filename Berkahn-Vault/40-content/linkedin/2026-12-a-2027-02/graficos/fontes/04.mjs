import sharp from 'sharp';
const d=[['Termoacústica 30 mm',277.05],['Cerâmica capa e canal',262.85],['Telha de aço 0,5 mm',128.88]];
const W=1080,H=1350,F="Manrope, 'Segoe UI', Arial, sans-serif";
const x0=70,x1=1010,vmax=300,X=v=>x0+(x1-x0)*v/vmax;
const fmt=v=>'R$ '+v.toFixed(2).replace('.',',');
let g='';
for(let v=0;v<=300;v+=50){g+=`<line x1="${X(v)}" x2="${X(v)}" y1="330" y2="960" stroke="#EDEDED" stroke-width="2"/><text x="${X(v)}" y="1000" font-size="28" fill="#666" text-anchor="middle">${v}</text>`;}
let b='';
d.forEach(([n,v],i)=>{const y=350+i*200;const c=i==2?'#999':'#1A1A1A';
b+=`<text x="${x0+14}" y="${y+34}" font-size="32" font-weight="700" fill="#000">${n}</text>
<rect x="${x0}" y="${y+56}" width="${X(v)-x0}" height="84" fill="${c}"/>
<text x="${X(v)-20}" y="${y+110}" font-size="34" font-weight="800" fill="#FFF" text-anchor="end">${fmt(v)}</text>`;});
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="${F}">
<rect width="100%" height="100%" fill="#FFFFFF"/>
<text x="70" y="120" font-size="56" font-weight="800" fill="#000">Quanto custa o telhado por m²</text>
<text x="70" y="172" font-size="30" fill="#4D4D4D">R$/m² de telhado inclinado (trama + telha)</text>
<text x="70" y="214" font-size="30" fill="#4D4D4D">São Paulo, jul/2026, desonerado, sem BDI</text>
${g}<line x1="${x0}" x2="${x0}" y1="330" y2="960" stroke="#000" stroke-width="3"/>${b}
<text x="${(x0+x1)/2}" y="1044" font-size="28" fill="#666" text-anchor="middle">R$ por m² de telhado</text>
<text x="70" y="1120" font-size="28" fill="#4D4D4D">Shingle: sem composição no SINAPI.</text>
<text x="70" y="1166" font-size="28" fill="#4D4D4D">Casa de referência de 250 m² com 318 m² de telhado.</text>
<text x="70" y="1252" font-size="28" fill="#666">Fonte: SINAPI/Caixa, ref. SP jul/2026, sem BDI.</text>
<text x="1010" y="1300" font-size="30" font-weight="800" fill="#000" text-anchor="end">berkahn.com.br</text>
</svg>`;
await sharp(Buffer.from(svg)).png().toFile('Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos/04-telhado-steel-frame-tipos-custo-m2.png');
