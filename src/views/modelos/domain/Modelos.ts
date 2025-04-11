export const TIPOS_MODELO = {
  ROTEIRO_PRESIDENTE: {
    value: 'ROTEIRO_PRESIDENTE',
    text: 'Roteiro de fases da Reunião',
  },
  PROPOSICAO: {value: 'PROPOSICAO', text: 'Proposição'},
} as const;

export type TipoModeloType =
  (typeof TIPOS_MODELO)[keyof typeof TIPOS_MODELO]['value'];
