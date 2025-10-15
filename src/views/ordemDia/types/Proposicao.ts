import {Orador, TipoListaOrador} from '@/views/orador/types/Orador';
import {
  RoteiroDestaques,
  RoteiroProcedimental,
  TipoProcedimental,
} from '@/views/ordemDia/types/Procedimental';
import {SecaoRoteiro} from '@/core/secaoRoteiro';

export enum PosSecaoAvulsaoProposicao {
  SECOES_PARECER_DO_RELATOR = 'SECOES_PARECER_DO_RELATOR',
  SECOES_VOTACAO = 'SECOES_VOTACAO',
  SECOES_ANUNCIO_VOTACAO = 'SECOES_ANUNCIO_VOTACAO',
  SECOES_BANCADA = 'SECOES_BANCADA',
  SECOES_ENCERRAMENTO_DISCUSSAO = 'SECOES_ENCERRAMENTO_DISCUSSAO',
  SECOES_REPLICA = 'SECOES_REPLICA',
  SECOES_ENCAMINHAMENTO = 'SECOES_ENCAMINHAMENTO',
  SECOES_EMENTA = 'SECOES_EMENTA',
  SECOES_DESTAQUES = 'SECOES_DESTAQUES',
  SECOES_REDACAO_FINAL = 'SECOES_REDACAO_FINAL',
  SECOES_ANTES_EMENTA = 'SECOES_ANTES_EMENTA',
}

export type CamposRoteiroProposicao =
  | 'parecerDoRelator'
  | 'votacao'
  | 'anuncioVotacao'
  | 'bancada'
  | 'discussao'
  | 'encaminhamento'
  | 'encerramentoDiscussao'
  | 'ementa'
  | 'replica'
  | 'redacaoFinal';

export type RoteiroProposicao = {
  uuid: string;
  parecerDoRelator: SecaoRoteiro | null;
  votacao: SecaoRoteiro | null;
  anuncioVotacao: SecaoRoteiro | null;
  bancada: SecaoRoteiro | null;
  discussao: SecaoRoteiro | null;
  encaminhamento: SecaoRoteiro | null;
  encerramentoDiscussao: SecaoRoteiro | null;
  ementa: SecaoRoteiro | null;
  replica: SecaoRoteiro | null;
  redacaoFinal: SecaoRoteiro | null;
  adicionadaManualmente: boolean;
  roteirosProcedimentais:
    | Record<TipoProcedimental, RoteiroProcedimental>
    | Record<string, never>;
  oradores: Record<TipoListaOrador, Orador[]> | Record<string, never>;
  secoesAvulsas:
    | Record<PosSecaoAvulsaoProposicao, SecaoRoteiro[]>
    | Record<string, never>;
  isVisivel: boolean;
  destaquesRoteiros: RoteiroDestaques[];
};

export const RoteiroProposicaoInicial: RoteiroProposicao = {
  uuid: '',
  parecerDoRelator: {uuid: '', valor: '', isVisivel: false, titulo: ''},
  votacao: {uuid: '', valor: '', isVisivel: false, titulo: ''},
  anuncioVotacao: {uuid: '', valor: '', isVisivel: false, titulo: ''},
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
  destaquesRoteiros: [],
};
export type Proposicao = {
  nomeAutor: string;
  prefixoAutor: string;
  nomeProposicao: string;
  nomeProposicaoExtenso: string;
  ordemItem: number;
  codProposicao: number;
  subTitulo: string;
  tituloFormatado: string;
  nomeRelator: string;
  roteiro: RoteiroProposicao;
};

export type Sessao = {
  titulo: string;
  letra: string;
  subsessao: Subsessao[];
};

export type Subsessao = {
  titulo: string;
  proposicoes: Proposicao[];
};
