import {Placeholder} from '../types';

export const RoteiroPresidentePlaceholders: Placeholder[] = [
  {
    placeholder: '${numeroReuniao}',
    description: 'Será substituído pelo número da reunião',
    examples: '23 \n 14 \n 15',
  },
  {
    placeholder: '${tituloReuniao}',
    description: 'Será substituído pelo título da reunião',
    examples: 'REUNIÃO DELIBERATIVA EXTRAORDINÁRIA',
  },
  {
    placeholder: '${dataReuniao}',
    description: 'Será substituído pela data da reunião',
    examples: ' 19 DE JUNHO DE 2024 \n 03 DE JULHO DE 2024',
  },
  {
    placeholder: '${nomeComissao}',
    description: 'Será substituído pelo nome da comissão',
    examples: 'CCJC \n CE \n CFT',
  },
];
