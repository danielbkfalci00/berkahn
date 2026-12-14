import sharp from 'sharp';
const W=1080,H=1350,F="Manrope, 'Segoe UI', Arial, sans-serif";
const y0=1000,yT=430,vmax=3.0,Y=v=>y0-(y0-yT)*v/vmax;
const bars=[{l1:'Parede de',l2:'Light Steel Frame',v:0.70,c:'#000',x:260},{l1:'Bloco cerâmico',l2:'6 furos, 14 cm',v:2.48,c:'#999',x:640}];
const bw=260;let g='';
for(let v=0;v<=3.0001;v+=0.5){g+=`<line x1="150" x2="1010" y1="${Y(v)}" y2="${Y(v)}" stroke="#E5E5E5" stroke-width="2"/><text x="134" y="${Y(v)+10}" font-size="28" fill="#666" text-anchor="end">${v.toFixed(1).replace('.',',')}</text>`;}
for(const b of bars){const cx=b.x+bw/2;
g+=`<rect x="${b.x}" y="${Y(b.v)}" width="${bw}" height="${y0-Y(b.v)}" fill="${b.c}"/>
<text x="${cx}" y="${Y(b.v)-18}" font-size="44" font-weight="800" fill="#000" text-anchor="middle">${b.v.toFixed(2).replace('.',',')}</text>
<text x="${cx}" y="${y0+46}" font-size="28" font-weight="700" fill="#000" text-anchor="middle">${b.l1}</text>
<text x="${cx}" y="${y0+84}" font-size="28" fill="#4D4D4D" text-anchor="middle">${b.l2}</text>`;}
const yl=Y(2.5);
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="${F}">
<rect width="100%" height="100%" fill="#FFF"/>
<text x="70" y="120" font-size="56" font-weight="800" fill="#000">Quanto calor a parede deixa passar</text>
<text x="70" y="174" font-size="30" fill="#4D4D4D">Transmitância térmica U, em W/m²K</text>
<text x="70" y="214" font-size="30" fill="#4D4D4D">Quanto menor, melhor o isolamento</text>
${g}
<line x1="150" x2="1010" y1="${yl}" y2="${yl}" stroke="#000" stroke-width="4" stroke-dasharray="16 10"/>
<text x="150" y="${yl-90}" font-size="28" font-weight="700" fill="#000">Limite NBR 15575: 2,50</text>
<text x="150" y="${yl-54}" font-size="28" fill="#4D4D4D">(zona de SP, fachada escura)</text>
<line x1="150" x2="1010" y1="${y0}" y2="${y0}" stroke="#000" stroke-width="3"/>
<text x="70" y="1170" font-size="28" fill="#4D4D4D">LSF: placa cimentícia, OSB, lã de vidro 9 cm, gesso.</text>
<text x="70" y="1210" font-size="28" fill="#666">Fonte: Bezerra et al., ENCAC 2023 (LSF);</text>
<text x="70" y="1246" font-size="28" fill="#666">ABNT NBR 15220-3 (bloco); NBR 15575-4, Tab. 13.</text>
<text x="1010" y="1300" font-size="30" font-weight="800" fill="#000" text-anchor="end">berkahn.com.br</text>
</svg>`;
await sharp(Buffer.from(svg)).png().toFile('Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos/14-steel-frame-esquenta-conforto-termico.png');
