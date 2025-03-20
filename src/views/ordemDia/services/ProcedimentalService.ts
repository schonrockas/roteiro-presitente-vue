import axios, {tratarErroPadrao} from '@/plugins/axios';
import {OrdemTrabalhoDTO} from '@/views/roteiro/domain/roteiro';

export type InversaoPautaDTO = {
  nomeAutor: string;
  item: string;
  proposicao: string;
  indiceProposicao: number;
};

export default {
  async loadOrdemTrabalho(
    codReuniao: string,
    uuid: string
  ): Promise<OrdemTrabalhoDTO> {
    return new Promise((resolve, reject) => {
      axios
        .post<OrdemTrabalhoDTO>(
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
};
