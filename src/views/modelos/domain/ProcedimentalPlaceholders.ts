import {Placeholder} from '../types';

export const procedimentalPlaceholders: Placeholder[] = [
  {
    placeholder: '{descricao}',
    description: 'Texto descritivo do procedimental.',
    examples: 'Requerimento de Votação Nomimal do REQUERIMENTO DE RETIRADA DE PAUTA - PL 892/2025\nRequerimento de Retirada de Matéria da Pauta - PL 892/2025\nRequerimento de Adiamento da Discussão Matéria Urgente - PL 892/2025'
  },
  {
    placeholder: '{tipo}',
    description: 'Tipo do procedimental.',
    examples: 'ADIAMENTO DA DISCUSSÃO\nADIAMENTO DA VOTAÇÃO\nREQUERIMENTO DE VOTAÇÃO NOMINAL DO MÉRITO'
  },
  {
    placeholder: '{autores}',
    description: 'Autores do procedimental. Será substituido a partir do nome selecionado na tabela de autores.',
    examples: 'Deputado João Silva \n Deputada Maria Santos\n Liderança do Partido ABC'
  },
  {
    placeholder: '{turno}',
    description: 'Informação do turno da proposição.',
    examples: '1º Turno/Turno Único\n'
  }
];
