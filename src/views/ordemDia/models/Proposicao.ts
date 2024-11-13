import {SecaoAvulsa, VisibilidadeComponente} from '@/models/roteiro';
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
  oradores: Record<TipoListaOrador, Orador[]>
  adicionadaManualmente: boolean;
  secoesReplica: SecaoAvulsa[];
  secoesAnuncioVotacao: SecaoAvulsa[];
  secoesVotacao: SecaoAvulsa[];
  secoesBancada: SecaoAvulsa[];
  secoesParecerDoRelator: SecaoAvulsa[];
  secoesEncerramentoDiscussao: SecaoAvulsa[];
  secoesEncaminhamento: SecaoAvulsa[];
  secoesEmenta: SecaoAvulsa[];
  roteirosProcedimentais:  Record<TipoProcedimental, RoteiroProcedimental>;
  visibilidadeComponentes: VisibilidadeComponente[];
  redacaoFinal: string;
  secoesRedacaoFinal: SecaoAvulsa[];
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
  oradoresDiscussao?: Orador[];
  oradoresEncaminhamento?: Orador[];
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