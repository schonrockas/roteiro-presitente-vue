import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import axios from '@/plugins/axios';
import RoteiroPresidente from '@/views/roteiro/domain/roteiro';
import * as pako from 'pako';
import {defineStore} from 'pinia';
import {computed, reactive} from 'vue';

export const useRoteiroStore = defineStore('roteiro', () => {
  const roteiroEmEdicao = reactive<RoteiroPresidente>(
    new RoteiroPresidente(null, null, null, null)
  );

  function $reset(): void {
    atualizarRoteiro(new RoteiroPresidente(null, null, null, null));
  }

  const isEdicao = computed(() => {
    return (
      roteiroEmEdicao.codRoteiroPresidente !== null &&
      roteiroEmEdicao.codRoteiroPresidente !== undefined
    );
  });

  const salvarRoteiro = async (): Promise<number> => {
    return new Promise((resolve, reject) => {
      if (!roteiroEmEdicao.codOrgao) {
        return;
      }

      // Adicionar ponto do usuário logado ao payload
      const usuarioStore = useUsuarioStore();
      const pontoUsuario = usuarioStore.usuarioLogado?.getPonto();

      const payloadComUsuario = {
        ...roteiroEmEdicao,
        pontoUsuarioResponsavel: pontoUsuario,
      };

      // Compress the payload with gzip
      const jsonPayload = JSON.stringify(payloadComUsuario);
      const compressedPayload = pako.gzip(jsonPayload);

      axios
        .put<number>('/v1/roteiros', compressedPayload, {
          headers: {
            'Content-Type': 'application/gzip',
            'Content-Encoding': 'gzip',
          },
        })
        .then(({data}) => {
          resolve(data);
        })
        .catch((error) => {
          reject(error);
        });
    });
  };

  const atualizarRoteiro = (roteiro: RoteiroPresidente): void => {
    Object.assign(roteiroEmEdicao, roteiro);
    roteiroEmEdicao.calcProposicoesMap();
  };

  return {
    isEdicao,
    $reset,
    roteiroEmEdicao,
    salvarRoteiro,
    atualizarRoteiro,
  };
});
