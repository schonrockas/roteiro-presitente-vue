import axios from '@/plugins/axios';
import RoteiroPresidente from '../domain/roteiro';
import {RoteiroItemGrid} from '../types';

// Interface para a resposta do backend
interface RoteiroBackendResponse {
  codRoteiroPresidente: string;
  apelido: string;
  dataCriacao: string;
  codigoReuniao: number;
  codigoOrgao: number;
  tipoCancelamento: string | null;
  pontoUsuarioResponsavel: string | null;
  tipoReuniao: string | null;
}

export default {
  async getRoteirosPaginados(params: {
    codOrgaos: number[];
    data: string;
    apelido: string;
    fromComissoesTemporarias: boolean;
    limit: number;
    offset: number;
    sort?: string | null;
    direction?: 'asc' | 'desc' | null;
  }): Promise<{content: RoteiroItemGrid[]; totalElements: number}> {
    return axios
      .get('/v1/roteiros', {
        params: {
          codOrgaos: params.codOrgaos.join(','),
          datRoteiro: params.data,
          apelido: params.apelido,
          fromComissoesTemporarias: params.fromComissoesTemporarias,
          limit: params.limit,
          pagina: params.offset / params.limit,
          sort: params.sort,
          direction: params.direction,
        },
      })
      .then((res) => ({
        ...res.data,
        content: res.data.content.map((item: RoteiroBackendResponse) => ({
          codRoteiroPresidente: item.codRoteiroPresidente,
          apelido: item.apelido,
          dataCriacao: item.dataCriacao,
          responsavel: item.pontoUsuarioResponsavel || '-',
          tipoReuniao: item.tipoReuniao || '-',
        })),
      }));
  },
  async getRoteirosSalvos(
    codOrgaos: number[],
    date: string,
    apelido: string,
    fromComissoesTemporarias: boolean,
    limite?: number | null
  ): Promise<RoteiroItemGrid[]> {
    return new Promise((resolve, reject) => {
      const params = new URLSearchParams();

      params.append('codOrgaos', codOrgaos.join(','));
      params.append('datRoteiro', date);
      params.append('apelido', apelido);
      params.append(
        'fromComissoesTemporarias',
        String(fromComissoesTemporarias)
      );

      if (limite !== null && limite !== undefined) {
        params.append('limite', String(limite));
      }

      axios
        .get<RoteiroItemGrid[]>(`/v1/roteiros?${params.toString()}`)
        .then(({data}) => {
          resolve(data);
        })
        .catch((error) => {
          if (error.response?.status === 404) {
            resolve([]);
          } else {
            reject(error);
          }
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

  obterRoteiroOrgao(
    codOrgao: number,
    codTipoReuniao?: number | null
  ): Promise<RoteiroPresidente> {
    return new Promise((resolve, reject) => {
      axios
        .get<RoteiroPresidente>(`/v1/roteiros/orgao/${codOrgao}`, {
          params: {
            codTipoReuniao,
          },
        })
        .then(({data}) => {
          resolve(data);
        })
        .catch((error) => {
          reject(error);
        });
    });
  },
};
