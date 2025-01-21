import axios from '@/plugins/axios';
import {RoteiroItemGrid} from '../types';

export default {
  async getRoteirosSalvos(
    date: string,
    apelido: string
  ): Promise<RoteiroItemGrid[]> {
    return new Promise((resolve, reject) => {
      axios
        .get<RoteiroItemGrid[]>(
          `/v1/roteiros?datRoteiro=${date}&apelido=${apelido}`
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

  async duplicarRoteiro(codRoteiroPresidente: number): Promise<boolean> {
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

  excluirRoteiro(codRoteiroPresidente: number): Promise<void> {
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
};
