import {SecaoAvulsa} from '@/models/roteiro';
import {Orador, TipoListaOrador} from '@/views/orador/types/Orador';
import {Procedimental, RoteiroProcedimental, TipoProcedimental} from '@/views/ordemDia/types/Procedimental';

export enum PosSecaoAvulsaoProposicao {
  SECOES_PARECER_DO_RELATOR = "SECOES_PARECER_DO_RELATOR",
  SECOES_VOTACAO = "SECOES_VOTACAO",
  SECOES_ANUNCIO_VOTACAO = "SECOES_ANUNCIO_VOTACAO",
  SECOES_BANCADA = "SECOES_BANCADA",
  SECOES_ENCERRAMENTO_DISCUSSAO = "SECOES_ENCERRAMENTO_DISCUSSAO",
  SECOES_REPLICA = "SECOES_REPLICA",
  SECOES_ENCAMINHAMENTO = "SECOES_ENCAMINHAMENTO",
  SECOES_EMENTA = "SECOES_EMENTA",
  SECOES_REDACAO_FINAL= "SECOES_REDACAO_FINAL"

}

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
   secoesAvulsas: Record<PosSecaoAvulsaoProposicao, SecaoAvulsa[]>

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