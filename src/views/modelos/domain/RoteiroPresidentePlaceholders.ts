import {Placeholder} from '../types';

export const RoteiroPlaceholder = {
  numeroReuniao: '${numeroReuniao}',
  tituloReuniao: '${tituloReuniao}',
  dataReuniao: '${dataReuniao}',
  nomeComissao: '${nomeComissao}',
  inversaoPauta: '${inversaoPauta}',
  autorOrdemTrabalho: '${autoresOrdemTrabalho}',
  descricaoRpdExtraPauta: '${descricaoRpdExtraPauta}',
  autorExtraPauta: '${autorExtraPauta}',
} as const;

export const RoteiroPresidentePlaceholders: Placeholder[] = [
  {
    placeholder: RoteiroPlaceholder.numeroReuniao,
    description: 'Será substituído pelo número da reunião',
    examples: '23 \n 14 \n 15',
  },
  {
    placeholder: RoteiroPlaceholder.tituloReuniao,
    description: 'Será substituído pelo título da reunião',
    examples: 'REUNIÃO DELIBERATIVA EXTRAORDINÁRIA',
  },
  {
    placeholder: RoteiroPlaceholder.dataReuniao,
    description: 'Será substituído pela data da reunião',
    examples: ' 19 DE JUNHO DE 2024 \n 03 DE JULHO DE 2024',
  },
  {
    placeholder: RoteiroPlaceholder.nomeComissao,
    description: 'Será substituído pelo nome da comissão',
    examples: 'CCJC \n CE \n CFT',
  },
  {
    placeholder: RoteiroPlaceholder.inversaoPauta,
    description:
      'Será substituído pela tabela de autores e itens da inversão de pauta',
    examples: '',
  },
  {
    placeholder: RoteiroPlaceholder.autorOrdemTrabalho,
    description:
      'Será substituído pelo nome do autor e partido do autor do requerimento de inversão da ordem dos trabalhos',
    examples: 'Capitão Alberto Neto - (vice-líder) (PL/AM)',
  },
  {
    placeholder: RoteiroPlaceholder.descricaoRpdExtraPauta,
    description:
      'Será substituído pelo texto de descrição do requerimento de inclusão de item na pauta.',
    examples: 'Inclusão do Requerimento 110/23 - CAPADR',
  },
  {
    placeholder: RoteiroPlaceholder.autorExtraPauta,
    description: 'Será substituído pelo autor do requerimento extra pauta.',
    examples: 'Fulano de Tal (Partido/Estado)',
  },
];
