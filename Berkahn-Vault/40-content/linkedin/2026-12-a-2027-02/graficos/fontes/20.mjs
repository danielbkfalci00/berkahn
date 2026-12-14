import sharp from 'sharp';
const d=[['Nervurada c/ EPS, laminado',50],['Maciça 10 cm, laminado sobre manta PP 5 mm',54],['Maciça 10 cm, laminado sobre manta PE 2 mm',56],['Maciça 12 cm, brita leve, laminado + manta PE',60],['Treliçada c/ EPS, laminado',63],['Maciça 12 cm, brita leve, porcelanato',78],['Treliçada c/ EPS, cerâmica esmaltada',85]];
const W=1080,H=1350,F="Manrope, 'Segoe UI', Arial, sans-serif";
const x0=70,x1=1010,vmax=90,X=v=>x0+(x1-x0)*v/vmax;
const top=380,row=100,yEnd=top+row*d.length;
const band=(a,b,c,t)=>`<rect x="${X(a)}" y="${top-20}" width="${X(b)-X(a)}" height="${yEnd-top+20}" fill="${c}"/><text x="${(X(a)+X(b))/2}" y="${top-34}" font-size="28" font-weight="700" fill="#333" text-anchor="middle">${t}</text>`;
let g=band(0,55,'#EDEDED','Superior')+band(55,65,'#F6F6F6','Interm.')+band(65,80,'#EDEDED','Mínimo');
for(const v of [0,20,40,55,65,80,90]) g+=`<line x1="${X(v)}" x2="${X(v)}" y1="${top-20}" y2="${yEnd}" stroke="#CCC" stroke-width="2"/><text x="${X(v)}" y="${yEnd+40}" font-size="28" fill="#666" text-anchor="middle">${v}</text>`;
d.forEach(([n,v],i)=>{const y=top+i*row;const c=v>80?'#999':'#000';
g+=`<text x="${x0}" y="${y+30}" font-size="28" fill="#1A1A1A">${n}</text><rect x="${x0}" y="${y+44}" width="${X(v)-x0}" height="36" fill="${c}"/><text x="${X(v)+12}" y="${y+73}" font-size="30" font-weight="800" fill="${c}">${v}</text>`;});
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="${F}">
<rect width="100%" height="100%" fill="#FFFFFF"/>
<text x="70" y="110" font-size="56" font-weight="800" fill="#000">Ruído de impacto entre pisos</text>
<text x="70" y="162" font-size="30" fill="#4D4D4D">L'nT,w em dB medido em campo (quanto menor, melhor)</text>
<text x="70" y="204" font-size="30" fill="#4D4D4D">Lajes de concreto x faixas da NBR 15575-3</text>
<text x="70" y="270" font-size="28" fill="#4D4D4D">Faixas: superior até 55; intermediário 56 a 65;</text>
<text x="70" y="306" font-size="28" fill="#4D4D4D">mínimo 66 a 80; acima de 80 não atende.</text>
${g}
<text x="${(x0+x1)/2}" y="${yEnd+80}" font-size="28" fill="#666" text-anchor="middle">L'nT,w (dB)</text>
<text x="70" y="1190" font-size="28" fill="#4D4D4D">Não há ensaio publicado de entrepiso seco de LSF.</text>
<text x="70" y="1240" font-size="26" fill="#666">Fonte: Nunes, Zini e Pagnussat, Acústica e Vibrações</text>
<text x="70" y="1274" font-size="26" fill="#666">n.46, dez/2014, Tabelas 4 e 5; ABNT NBR 15575-3.</text>
<text x="1010" y="1300" font-size="30" font-weight="800" fill="#000" text-anchor="end">berkahn.com.br</text>
</svg>`;
await sharp(Buffer.from(svg)).png().toFile('Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos/20-acustica-entrepiso-steel-frame.png');
