import sharp from 'sharp';
const d=[
['Pública federal (exceto RS)','A; NZEB em 2035',2027,'#000'],
['Pública federal no RS','A; NZEB em 2037',2028,'#000'],
['Residencial, +100 mil hab.','classe C',2030,'#4D4D4D'],
['Interesse social, todo o país','classe C',2030,'#4D4D4D'],
['Comercial e serviços, +100 mil','classe C',2030,'#4D4D4D'],
['Estaduais e distritais','A; NZEB em 2037',2032,'#000'],
['Resid., com. e serv., +50 mil hab.','classe C',2040,'#4D4D4D']];
const W=1080,H=1350,F="Manrope, 'Segoe UI', Arial, sans-serif";
const x0=90,x1=990,a=2026,b=2041,X=v=>x0+(x1-x0)*(v-a)/(b-a);
const top=290,row=100,yEnd=top+row*d.length;
let g='';
for(const v of [2027,2030,2035,2040]) g+=`<line x1="${X(v)}" x2="${X(v)}" y1="${top-10}" y2="${yEnd}" stroke="#DDD" stroke-width="2"/><text x="${X(v)}" y="${yEnd+42}" font-size="28" fill="#666" text-anchor="middle">${v}</text>`;
d.forEach(([n,cl,yr,c],i)=>{const y=top+i*row;
g+=`<text x="${x0-20}" y="${y+30}" font-size="28" fill="#1A1A1A">${n}: <tspan font-weight="800" fill="${c}">${cl}</tspan></text>
<line x1="${X(yr)}" x2="${x1}" y1="${y+62}" y2="${y+62}" stroke="${c}" stroke-width="10"/>
<circle cx="${X(yr)}" cy="${y+62}" r="14" fill="${c}"/>
<text x="${X(yr)-24}" y="${y+72}" font-size="28" font-weight="800" fill="${c}" text-anchor="end">${yr}</text>`;});
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="${F}">
<rect width="100%" height="100%" fill="#FFFFFF"/>
<text x="70" y="110" font-size="56" font-weight="800" fill="#000">Quando a ENCE passa a valer</text>
<text x="70" y="162" font-size="30" fill="#4D4D4D">Ano de início (1º de janeiro) e classe mínima exigida</text>
<text x="70" y="204" font-size="30" fill="#4D4D4D">por tipo de edificação e porte do município</text>
${g}
<text x="70" y="1068" font-size="28" fill="#4D4D4D">Classe C: desempenho térmico mínimo; vale autodeclaração</text>
<text x="70" y="1104" font-size="28" fill="#4D4D4D">com ART ou RRT (ENCE Parcial C). NZEB: classe A com 50%</text>
<text x="70" y="1140" font-size="28" fill="#4D4D4D">ou mais da energia primária gerada no local. Vale a data</text>
<text x="70" y="1176" font-size="28" fill="#4D4D4D">de protocolo do alvará.</text>
<text x="70" y="1236" font-size="28" fill="#666">Fonte: Resolução CGIEE nº 4/2025 (MME),</text>
<text x="70" y="1272" font-size="28" fill="#666">Anexo I, Tabela 1; arts. 2, 4, 7 e 9.</text>
<text x="1010" y="1310" font-size="30" font-weight="800" fill="#000" text-anchor="end">berkahn.com.br</text>
</svg>`;
await sharp(Buffer.from(svg)).png().toFile('Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos/22-ence-obrigatoria-etiqueta-eficiencia-casa.png');
