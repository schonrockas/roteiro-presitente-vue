import {Orador, TipoListaOrador} from '@/views/orador/types/Orador';
import {SecaoRoteiro} from '@/core/secaoRoteiro';

export type RoteiroDestaques = {
  uuid: string;
  titulo: string;
  ordem: number;
  idAutorAcessoria: number;
  idAutorAcessoriaPai: number;
  isVisivel: boolean;
  autor: string;
  codArquivoAutenticado: string;
  numero: number;
  conteudo?: SecaoRoteiro;
  votacaoNominal?: SecaoRoteiro;
  votacao?: SecaoRoteiro;
  descricaoAutorAcessoria: string;

}

export type RoteiroProcedimental = {
  uuid: string;
  anuncio: SecaoRoteiro;
  encaminhamento: SecaoRoteiro;
  orientacaoBancada: SecaoRoteiro;
  votacao: SecaoRoteiro;
  oradores: Orador[];
  isVisivel: boolean;
  titulo: string;
  autores: string[];
  tipo: string;
};

export enum TipoProcedimental {
  RETIRADA_PAUTA = 'RETIRADA DE PAUTA',
  VOTACAO_NOMINAL_RETIRADA_PAUTA = 'VOTAÇÃO NOMINAL RETIRADA DE PAUTA',
  VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO = 'VOTAÇÃO NOMINAL ADIAMENTO DE DISCUSSÃO',
  ADIAMENTO_DISCUSSAO = 'ADIAMENTO DA DISCUSSÃO',
  ENCERRAMENTO_DISCUSSAO = 'ENCERRAMENTO DA DISCUSSÃO',
  VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO = 'VOTAÇÃO NOMINAL ENCERRAMENTO DE DISCUSSÃO',
  VOTACAO_NOMINAL_ADIAMENTO_VOTACAO = 'VOTAÇÃO NOMINAL ADIAMENTO DE VOTAÇÃO',
  ADIAMENTO_VOTACAO = 'ADIAMENTO DA VOTAÇÃO',
  VOTACAO_NOMINAL = 'VOTAÇÃO NOMINAL',
  DESTAQUE = 'DESTAQUE',
  VOTACAO_NOMINAL_DESTAQUE = 'VOTAÇÃO NOMINAL DE DESTAQUE',
  QUEBRA_INTERSTICIO = 'REQUERIMENTO DE QUEBRA INTERSTÍCIO - PEC',
  ALTERACAO_ORDEM_TRABALHO = 'ALTERAÇÃO DA ORDEM DOS TRABALHOS',
}

export const tipoProcedimentalToTipoListaOrador: Record<
  TipoProcedimental,
  TipoListaOrador
> = {
  [TipoProcedimental.RETIRADA_PAUTA]: TipoListaOrador.RETIRADA_PAUTA,
  [TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA]:
    TipoListaOrador.VOTACAO_NOMINAL_RETIRADA_PAUTA,
  [TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO]:
    TipoListaOrador.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO,
  [TipoProcedimental.ADIAMENTO_DISCUSSAO]: TipoListaOrador.ADIAMENTO_DISCUSSAO,
  [TipoProcedimental.ENCERRAMENTO_DISCUSSAO]:
    TipoListaOrador.ENCERRAMENTO_DISCUSSAO,
  [TipoProcedimental.VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO]:
    TipoListaOrador.VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO,
  [TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO]:
    TipoListaOrador.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO,
  [TipoProcedimental.ADIAMENTO_VOTACAO]: TipoListaOrador.ADIAMENTO_VOTACAO,
  [TipoProcedimental.VOTACAO_NOMINAL]: TipoListaOrador.VOTACAO_NOMINAL_MERITO,
  [TipoProcedimental.DESTAQUE]: TipoListaOrador.DESTAQUES,
  [TipoProcedimental.VOTACAO_NOMINAL_DESTAQUE]:
    TipoListaOrador.VOTACAO_NOMINAL_DESTAQUE,
  [TipoProcedimental.QUEBRA_INTERSTICIO]: TipoListaOrador.QUEBRA_INTERSTICIO,
  [TipoProcedimental.ALTERACAO_ORDEM_TRABALHO]:
    TipoListaOrador.ALTERACAO_ORDEM_TRABALHO,
};

export type Procedimental = {
  idItemPastaPlenario: number;
  descricao: string;
  autor: string;
  idSituacao: number;
  descSituacao: string;
  tipo: TipoProcedimental;
  codArquivoAutenticado: string;
  labelDestaque: string;
  descricaoDestaque: string;
};
