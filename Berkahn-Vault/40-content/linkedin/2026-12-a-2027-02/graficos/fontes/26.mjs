import { exportar } from './base.mjs';
import { corte } from './pecas.mjs';
await exportar('26-anatomia-parede-steel-frame', {
  titulo: ['O que tem', 'dentro da', 'parede'],
  subtitulo: 'Parede externa em Light<br>Steel Frame, de 12 a 20 cm<br>conforme fachada e perfil',
  fonteDados: 'Divisória interna: 7 a 15 cm. Z275: revestimento de 275 g/m² de zinco,<br>mínimo da ABNT NBR 15253 para perfil estrutural. Espessuras fora de escala.',
  fonteLonga: true,
  ...corte([
    { h: 70, cor: '#4D4D4D' }, { h: 22, cor: '#000' }, { h: 60, cor: '#BDBAB0' },
    { h: 380, cor: '#F4F2EC', hachura: '#BDBAB0', perfil: '#000' }, { h: 60, cor: '#DCD9D0' },
  ], [
    { banda: 0, nome: 'Acabamento da fachada', detalhe: 'placa cimentícia ou EIFS' },
    { banda: 1, nome: 'Membrana', detalhe: 'barra a água e deixa o vapor sair' },
    { banda: 2, nome: 'Placa de OSB', detalhe: 'trava a estrutura' },
    { banda: 3.25, nome: 'Perfil de aço Z275', detalhe: 'galvanizado contra a corrosão' },
    { banda: 3.7, nome: 'Lã', detalhe: 'segura calor e barulho' },
    { banda: 4, nome: 'Drywall', detalhe: 'o lado de dentro da casa' },
  ]),
}, 2.4);
