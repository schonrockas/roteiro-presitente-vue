export enum TipoProposicao {
  PL = 'PL',
  PLP = 'PLP',
  PRC = 'PRC',
  MSC = 'MSC',
  REQ = 'REQ',
  PDL = 'PDL',
  MPV = 'MPV',
  PEC1 = 'PEC1', // PEC - 1 º turno
  PEC2 = 'PEC2', // PEC - 2 º turno
}

export function getTipoProposicaoKeyByValue(value: string): string {
  for (const [key, enumValue] of Object.entries(TipoProposicao)) {
    if (enumValue === value) {
      return key;
    }
  }
  return '';
}

export interface Placeholder {
  placeholder: string;
  description: string;
  examples: string;
}
