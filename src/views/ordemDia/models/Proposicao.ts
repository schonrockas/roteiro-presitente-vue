import {SecaoAvulsa, TipoSecaoAvulsaOrdemDia} from '@/models/roteiro';
import {Orador, TipoListaOrador} from '@/views/orador/types/Orador';
import {Procedimental, RoteiroProcedimental, TipoProcedimental} from '@/views/ordemDia/types/Procedimental';

export type RoteiroProposicao = {
   parecerDoRelator: string;
   votacao: string;
   anuncioVotacao: string;
   bancada: string;
   discussao: string;
   andamento: string;
   encerramentoDiscussao: string;
   ementa: string;
   replica: string;
   redacaoFinal: string;
   adicionadaManualmente: boolean;
   roteirosProcedimentais:  Record<TipoProcedimental, RoteiroProcedimental>;
   oradores: Record<TipoListaOrador, Orador[]>
   secoesAvulsas: Record<TipoSecaoAvulsaOrdemDia, SecaoAvulsa[]>

}

export type Proposicao = {
  nomeAutor: string;
  prefixoAutor: string;
  nomeProposicao: string;
  ementa: string;
  nomeProposicaoExtenso: string;
  ordemItem: number;
  codProposicao: number;
  sinopse: string;
  subTitulo: string;
  tituloFormatado: string;
  roteiro: RoteiroProposicao;
  procedimentais?:  Record<TipoProcedimental, Procedimental[]>;
}

// export class Proposicao {
//   nomeAutor: string;
//   prefixoAutor: string;
//   nomeProposicao: string;
//   ementa: string;
//   nomeProposicaoExtenso: string;
//   ordemItem: number;
//   codProposicao: number;
//   sinopse: string;
//   subTitulo: string;
//   tituloFormatado: string;
//   roteiro: RoteiroProposicao;
//   procedimentais?: Record<TipoProcedimental, Procedimental[]>;
//   oradoresDiscussao?: Orador[];
//   oradoresEncaminhamento?: Orador[];
//
//   constructor(
//     nomeAutor: string,
//     prefixoAutor: string,
//     nomeProposicao: string,
//     ementa: string,
//     nomeProposicaoExtenso: string,
//     ordemItem: number,
//     codProposicao: number,
//     sinopse: string,
//     subTitulo: string,
//     tituloFormatado: string,
//     roteiro: RoteiroProposicao,
//     procedimentais?: Record<TipoProcedimental, Procedimental[]>,
//     oradoresDiscussao?: Orador[],
//     oradoresEncaminhamento?: Orador[]
//   ) {
//     this.nomeAutor = nomeAutor;
//     this.prefixoAutor = prefixoAutor;
//     this.nomeProposicao = nomeProposicao;
//     this.ementa = ementa;
//     this.nomeProposicaoExtenso = nomeProposicaoExtenso;
//     this.ordemItem = ordemItem;
//     this.codProposicao = codProposicao;
//     this.sinopse = sinopse;
//     this.subTitulo = subTitulo;
//     this.tituloFormatado = tituloFormatado;
//     this.roteiro = roteiro;
//     this.procedimentais = procedimentais;
//     this.oradoresDiscussao = oradoresDiscussao;
//     this.oradoresEncaminhamento = oradoresEncaminhamento;
//   }
// }