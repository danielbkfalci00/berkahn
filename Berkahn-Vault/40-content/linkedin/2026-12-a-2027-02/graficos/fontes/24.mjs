import { exportar } from './base.mjs';
import { corte } from './pecas.mjs';
// Parede interna ilustrativa: o número e o tipo de placa saem do projeto de cada parede.
const gesso = { h: 48, cor: '#000', sep: true };
await exportar('24-steel-frame-fogo-incendio', {
  titulo: ['Quanto tempo', 'a parede', 'segura o fogo'],
  subtitulo: 'A norma usa 30 minutos<br>como referência para casa<br>de até dois pavimentos',
  fonteDados: 'Referência de 30 min: ABNT NBR 14432, residência de até dois pavimentos; área total<br>de até 750 m² pode ser dispensada. Camadas ilustrativas: o projeto define cada parede.',
  fonteLonga: true,
  ...corte([gesso, gesso, { h: 330, cor: '#F4F2EC', hachura: '#8C8C8C', perfil: '#000' }, gesso, gesso], [
    { banda: 0.5, nome: 'Placas de gesso', detalhe: 'quantidade e tipo saem do projeto' },
    { banda: 2.3, nome: 'Perfil de aço galvanizado', detalhe: 'fica no meio, longe da chama' },
    { banda: 2.75, nome: 'Lã mineral', detalhe: 'não queima e segura o calor' },
    { banda: 3.5, nome: 'Placas de gesso', detalhe: 'dos dois lados da parede' },
  ], { cimo: 'um lado da parede', baixo: 'outro lado' }),
}, 2.2);
