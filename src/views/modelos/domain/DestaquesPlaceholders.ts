import {Placeholder} from '../types';

export const destaquesPlaceholders: Placeholder[] = [
  {
    placeholder: '${numero}',
    description: 'Será substituído pelo número do destaque',
    examples: '1\n2\n3',
  },
  {
    placeholder: '${lideranca}',
    description: 'Será substituído pelo partido ou bloco parlamentar que propôs o destaque.',
    examples: 'PL, Federação Brasil da Esperança - Fe Brasil, UNIÃO, PP, PSD, REPUBLICANOS, MDB, PDT, Federação PSDB CIDADANIA, PSB, PODE\nNOVO\nPT\nPSOL',
  },
  {
    placeholder: '${autorComplemento}',
    description: 'Será substituído pelo nome do lider do partido ou do bloco que propôs o destaque.',
    examples: 'FULANO DE TAL\nCICLANO DE TAL\nBELTRANO DE TAL',
  },
  {
    placeholder: '${descricao}',
    description: 'Será substituído pela descrição do destaque (descricaoAutorAcessoria)',
    examples: 'Destaque da emenda de plenário nº 1.\nDestaque para Votação em Separado do §1º do art. 4º do substitutivo, apresentado ao PL 2583/2020\nDestaque de Preferência do projeto original',
  },
  {
    placeholder: '${turno}',
    description: 'Será substituído pela informação do turno da proposição',
    examples: '1º Turno/Turno Único\ninciso II do art. 3º\nparágrafo único do art. 10',
  },
  {
    placeholder: '${tipodestaque}',
    description: 'Será substituído pelo tipo do destaque',
    examples: '161, I',
  }
];
