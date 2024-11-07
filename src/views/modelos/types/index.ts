import {getEnumKeyByValue} from '@/utils/enum';

export enum TipoProposicao{
  PL  = 1,
  PLP = 2,
  PRC = 3,
  MSC = 4,
  REQ = 5 ,
  PDL = 6,
  MPV = 7,
  PEC1 = 8, // PEC - 1 º turno
  PEC2 = 9, // PEC - 2 º turno
}

export function getTipoProposicaoKeyByValue(value: number): string {
  return getEnumKeyByValue(TipoProposicao, value);
}