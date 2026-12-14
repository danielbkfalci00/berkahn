import sharp from 'sharp';
const alv=[1250000,1262250,1274860,1287852,1301248,1315073,1329352,1344113,1359385,1375198,1391585];
const lsf=[1325000,1335825,1346902,1358246,1369873,1381801,1394046,1406629,1419569,1432889,1446609];
const W=1080,H=1350,F="Manrope, 'Segoe UI', Arial, sans-serif";
const x0=190,x1=900,y0=1010,yT=420,vmin=1200000,vmax=1500000;
const X=i=>x0+(x1-x0)*i/10, Y=v=>y0-(y0-yT)*(v-vmin)/(vmax-vmin);
const fmt=v=>'R$ '+Math.round(v/1000).toLocaleString('pt-BR')+' mil';
let g='';
for(let v=vmin;v<=vmax;v+=50000){g+=`<line x1="${x0}" x2="${x1}" y1="${Y(v)}" y2="${Y(v)}" stroke="#E5E5E5" stroke-width="2"/><text x="${x0-16}" y="${Y(v)+10}" font-size="28" fill="#666" text-anchor="end">${(v/1e6).toFixed(2).replace('.',',')}</text>`;}
for(const i of [0,2,4,6,8,10]) g+=`<text x="${X(i)}" y="${y0+46}" font-size="28" fill="#666" text-anchor="middle">${i}</text>`;
const path=a=>a.map((v,i)=>`${i?'L':'M'}${X(i)},${Y(v)}`).join(' ');
const dots=(a,c)=>[0,10].map(i=>`<circle cx="${X(i)}" cy="${Y(a[i])}" r="9" fill="${c}"/>`).join('');
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="${F}">
<rect width="100%" height="100%" fill="#FFFFFF"/>
<text x="70" y="120" font-size="56" font-weight="800" fill="#000">Steel frame x alvenaria em 10 anos</text>
<text x="70" y="172" font-size="30" fill="#4D4D4D">Custo acumulado (obra, energia, manutenção), eixo em R$ milhões</text>
<text x="70" y="214" font-size="30" fill="#4D4D4D">Casa de 250 m² em São Paulo</text>
<rect x="70" y="240" width="200" height="44" rx="4" fill="#1A1A1A"/><text x="170" y="271" font-size="28" font-weight="700" fill="#FFF" text-anchor="middle">ESTIMATIVA</text>
<line x1="70" x2="110" y1="335" y2="335" stroke="#000" stroke-width="7"/><text x="122" y="345" font-size="30" fill="#000">Light Steel Frame</text>
<line x1="420" x2="460" y1="335" y2="335" stroke="#999" stroke-width="7"/><text x="472" y="345" font-size="30" fill="#000">Alvenaria</text>
${g}
<text x="${(x0+x1)/2}" y="${y0+92}" font-size="28" fill="#666" text-anchor="middle">Anos após a obra</text>
<path d="${path(alv)}" fill="none" stroke="#999" stroke-width="7"/>
<path d="${path(lsf)}" fill="none" stroke="#000" stroke-width="7"/>
${dots(alv,'#999')}${dots(lsf,'#000')}
<text x="${X(0)+16}" y="${Y(lsf[0])-60}" font-size="28" font-weight="700" fill="#000">${fmt(lsf[0])}</text>
<text x="${X(0)+16}" y="${Y(alv[0])+44}" font-size="28" font-weight="700" fill="#666">${fmt(alv[0])}</text>
<text x="${X(10)}" y="${Y(lsf[10])-22}" font-size="28" font-weight="700" fill="#000" text-anchor="end">${fmt(lsf[10])}</text>
<text x="${X(10)}" y="${Y(alv[10])+95}" font-size="28" font-weight="700" fill="#666" text-anchor="end">${fmt(alv[10])}</text>
<text x="70" y="1170" font-size="28" fill="#4D4D4D">Premissas (hipóteses): energia 6.000 x 4.200 kWh/ano,</text>
<text x="70" y="1206" font-size="28" fill="#4D4D4D">R$ 1,00/kWh com alta de 6% ao ano; manutenção 0,5% ao ano.</text>
<text x="70" y="1252" font-size="28" fill="#666">Fonte: estimativa Berkahn; ref. CUB SindusCon-SP nov/2026;</text>
<text x="70" y="1288" font-size="28" fill="#666">tarifa estimada a partir de InfoMoney.</text>
<text x="1010" y="1288" font-size="30" font-weight="800" fill="#000" text-anchor="end">berkahn.com.br</text>
</svg>`;
await sharp(Buffer.from(svg)).png().toFile('Berkahn-Vault/40-content/linkedin/2026-12-a-2027-02/graficos/12-steel-frame-vs-alvenaria.png');
