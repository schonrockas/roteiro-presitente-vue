export const TIPOS_MODELO = {
  ROTEIRO_PRESIDENTE: {
    value: 'ROTEIRO_PRESIDENTE',
    text: 'Roteiro de fases da Reunião',
  },
  PROPOSICAO: {value: 'PROPOSICAO', text: 'Proposição'},
  PROCEDIMENTAL: {value: 'PROCEDIMENTAL', text: 'Procedimental'},
  DESTAQUES: {value: 'DESTAQUES', text: 'Destaques'},
} as const;

export type TipoModeloType =
  (typeof TIPOS_MODELO)[keyof typeof TIPOS_MODELO]['value'];


export const opcoesModelos = Object.values(TIPOS_MODELO).map(tipo => ({
  text: tipo.text,
  value: tipo.value,
}));
