import axios, {tratarErroPadrao} from '@/plugins/axios';
import {OrdemTrabalhoDTO} from '@/views/roteiro/domain/roteiro';
import {RoteiroProcedimental} from '../types/Procedimental';

export type InversaoPautaDTO = {
  nomeAutor: string;
  item: string;
  proposicao: string;
  indiceProposicao: number;
};

export type ProposicaoInvertidaDTO = {
  ordem: number;
  proposicaoNome: string;
  codProposicao: number;
  situacaoItem: number;
  codParlamentarRelator: number;
  nomRelator: string;
  partidoRelator: string;
  ufRelator: string;
  bolRelatorPresente: number;
  proposicaoNomeCurto: string;
  numOrdemInversao: string;
};

export type ExtraPautaResponseDTO = {
  extraPautasRPD: ExtraPautaDTO[];
  extraPautaVotacaoNominal: RoteiroProcedimental | null;
};

export type ExtraPautaDTO = {
  autor: string;
  descricao: string;
  descricaoFormatada: string;
};

export default {
  async loadOrdemTrabalho(
    codReuniao: string,
    uuid: string
  ): Promise<OrdemTrabalhoDTO> {
    return new Promise((resolve, reject) => {
      axios
        .get<OrdemTrabalhoDTO>(
          `/v1/reunioes/ordemTrabalho/${codReuniao}/roteiro/${uuid}`
        )
        .then(({data}) => {
          if (data) {
            resolve(data);
          }
        })
        .catch((error) => {
          reject(tratarErroPadrao(error));
        });
    });
  },

  async loadInversaoPauta(
    codReuniao: string
  ): Promise<InversaoPautaDTO[] | []> {
    return new Promise((resolve, reject) => {
      axios
        .get<InversaoPautaDTO[]>(`/v1/reunioes/inversaoPauta/${codReuniao}`)
        .then(({data}) => {
          resolve(data);
        })
        .catch((error) => {
          reject(tratarErroPadrao(error));
        });
    });
  },

  obterPautaInvertida(codReuniao: string): Promise<ProposicaoInvertidaDTO[]> {
    return new Promise((resolve, reject) => {
      axios
        .get<ProposicaoInvertidaDTO[]>(`/v1/ordemDia/invertida/${codReuniao}`)
        .then(({data}) => {
          resolve(data);
        })
        .catch((error) => {
          reject(tratarErroPadrao(error));
        });
    });
  },

  async obterRpdExtraPauta(
    codReuniao: string,
    uuid: string
  ): Promise<ExtraPautaResponseDTO> {
    return new Promise((resolve, reject) => {
      axios
        .get<ExtraPautaResponseDTO>(
          `/v1/reunioes/extraPauta/${codReuniao}/roteiro/${uuid}`
        )
        .then(({data}) => {
          resolve(data);
        })
        .catch((error) => {
          reject(tratarErroPadrao(error));
        });
    });
  },
};
