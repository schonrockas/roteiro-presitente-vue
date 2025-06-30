import {Placeholder} from '../types';

export const destaquesPlaceholders: Placeholder[] = [
  {
    placeholder: '${numeroDestaque}',
    description: 'Será substituído pelo número do destaque',
    examples: '1\n2\n3',
  },
  {
    placeholder: '${tituloDestaque}',
    description: 'Será substituído pelo título do destaque',
    examples: 'DESTAQUE Nº 1\nDESTAQUE Nº 2 DO ART. 5º\nDESTAQUE SUPRESSIVO',
  },
  {
    placeholder: '${autorDestaque}',
    description: 'Será substituído pelo nome do autor do destaque',
    examples: 'FULANO DE TAL\nCICLANO DE TAL\nBELTRANO DE TAL',
  },
  {
    placeholder: '${partidoAutorDestaque}',
    description: 'Será substituído pelo partido do autor do destaque',
    examples: 'PT\nPSDB\nPL',
  },
  {
    placeholder: '${ufAutorDestaque}',
    description: 'Será substituído pela UF do autor do destaque',
    examples: 'SP\nRJ\nMG',
  },
  {
    placeholder: '${conteudoDestaque}',
    description: 'Será substituído pelo conteúdo/texto do destaque',
    examples: 'Supressão do art. 5º\nAlteração do inciso II do art. 3º\nInclusão de parágrafo único',
  },
  {
    placeholder: '${resultadoVotacao}',
    description: 'Será substituído pelo resultado da votação do destaque',
    examples: 'APROVADO\nREJEITADO\nPREJUDICADO',
  },
  {
    placeholder: '${tipoDestaque}',
    description: 'Será substituído pelo tipo do destaque',
    examples: 'SUPRESSIVO\nSUBSTITUTIVO\nMODIFICATIVO\nADITIVO',
  },
  {
    placeholder: '${dispositivoDestaque}',
    description: 'Será substituído pelo dispositivo objeto do destaque',
    examples: 'art. 5º\ninciso II do art. 3º\nparágrafo único do art. 10',
  },
];
