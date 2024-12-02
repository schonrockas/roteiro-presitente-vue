import {Orador, TipoListaOrador} from '@/views/orador/types/Orador';
import {Procedimental, RoteiroProcedimental, TipoProcedimental} from '@/views/ordemDia/types/Procedimental';
import {SecaoRoteiro} from '@/core/secaoRoteiro';

export enum PosSecaoAvulsaoProposicao {
  SECOES_PARECER_DO_RELATOR = "SECOES_PARECER_DO_RELATOR",
  SECOES_VOTACAO = "SECOES_VOTACAO",
  SECOES_ANUNCIO_VOTACAO = "SECOES_ANUNCIO_VOTACAO",
  SECOES_BANCADA = "SECOES_BANCADA",
  SECOES_ENCERRAMENTO_DISCUSSAO = "SECOES_ENCERRAMENTO_DISCUSSAO",
  SECOES_REPLICA = "SECOES_REPLICA",
  SECOES_ENCAMINHAMENTO = "SECOES_ENCAMINHAMENTO",
  SECOES_EMENTA = "SECOES_EMENTA",
  SECOES_DESTAQUES= "SECOES_DESTAQUES",
  SECOES_REDACAO_FINAL= "SECOES_REDACAO_FINAL"

}

export type CamposRoteiroProposicao = "parecerDoRelator" | "votacao" | "anuncioVotacao" | "bancada" | "discussao"
                                      | "encaminhamento" | "encerramentoDiscussao" | "ementa" | "replica" | 'redacaoFinal';

export type RoteiroProposicao = {
   uuid: string;
   parecerDoRelator: SecaoRoteiro;
   votacao: SecaoRoteiro;
   anuncioVotacao: SecaoRoteiro;
   bancada: SecaoRoteiro;
   discussao: SecaoRoteiro;
   encaminhamento: SecaoRoteiro;
   encerramentoDiscussao: SecaoRoteiro;
   ementa: SecaoRoteiro;
   replica: SecaoRoteiro;
   redacaoFinal: SecaoRoteiro;
   adicionadaManualmente: boolean;
   roteirosProcedimentais:  Record<TipoProcedimental, RoteiroProcedimental> | {};
   oradores: Record<TipoListaOrador, Orador[]> | {};
   secoesAvulsas: Record<PosSecaoAvulsaoProposicao, SecaoRoteiro[]> | {};
   isVisivel: boolean;
   destaquesRoteiros: RoteiroProcedimental[];

}

export const RoteiroProposicaoInicial: RoteiroProposicao = {
  uuid: "",
  parecerDoRelator: {uuid: '', valor: '', isVisivel: false, titulo: ''},
  votacao: {uuid: '', valor: '', isVisivel: false, titulo: ''},
  anuncioVotacao:{uuid: '', valor: '', isVisivel: false, titulo: ''},
  bancada: {uuid: '', valor: '', isVisivel: false, titulo: ''},
  discussao: {uuid: '', valor: '', isVisivel: false, titulo: ''},
  encaminhamento: {uuid: '', valor: '', isVisivel: false, titulo: ''},
  encerramentoDiscussao: {uuid: '', valor: '', isVisivel: false, titulo: ''},
  ementa: {uuid: '', valor: '', isVisivel: false, titulo: ''},
  replica: {uuid: '', valor: '', isVisivel: false, titulo: ''},
  redacaoFinal: {uuid: '', valor: '', isVisivel: false, titulo: ''},
  adicionadaManualmente: false,
  roteirosProcedimentais: {},
  oradores: {},
  secoesAvulsas: {},
  isVisivel: false,
  destaquesRoteiros: []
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