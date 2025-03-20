import axios from '@/plugins/axios';
import {RoteiroItemGrid} from '../types';
import RoteiroPresidente from '../domain/roteiro';

export default {
  async getRoteirosSalvos(
    codOrgaos: number[],
    date: string,
    apelido: string,
    fromComissoesTemporarias: boolean,
    limite?: number | null,
  ): Promise<RoteiroItemGrid[]> {
    return new Promise((resolve, reject) => {
      axios
        .get<RoteiroItemGrid[]>(
          `/v1/roteiros?codOrgaos=${codOrgaos}&datRoteiro=${date}&apelido=${apelido}&fromComissoesTemporarias=${fromComissoesTemporarias}${
          limite !== null && limite !== undefined ? `&limite=${limite}` : ""
        }`
        )
        .then(({data}) => {
          resolve(data);
        })
        .catch((error) => {
          if (error.response.status === 404) {
            resolve([]);
          }
          reject(error);
        });
    });
  },

  async duplicarRoteiro(codRoteiroPresidente: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      axios
        .post<boolean>(`/v1/roteiros/${codRoteiroPresidente}/duplicar`)
        .then(({data}) => {
          resolve(data);
        })
        .catch((error) => {
          reject(error);
        });
    });
  },

  excluirRoteiro(codRoteiroPresidente: string): Promise<void> {
    return new Promise((resolve, reject) => {
      axios
        .delete(`/v1/roteiros/${codRoteiroPresidente}`)
        .then(() => {
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  },

  obterRoteiroOrgao(codOrgao: number): Promise<RoteiroPresidente> {
    return new Promise((resolve, reject) => {
      axios
        .get<RoteiroPresidente>(`/v1/roteiros/orgao/${codOrgao}`)
        .then(({data}) => {
          resolve(data);
        })
        .catch((error) => {
          reject(error);
        });
    });
  },
};
