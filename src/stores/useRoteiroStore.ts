import Roteiro from '@/models/roteiro';
import { defineStore } from 'pinia';
import { reactive } from 'vue';

export const useRoteiroStore = defineStore('roteiro', () => {

  const exibicoes = reactive<{ [key: string]: boolean }>({});

  const roteiroEmEdicao = reactive<Roteiro>(new Roteiro());

  function alternarVisibilidade(item: string) {
    if (roteiroEmEdicao.visibilidadeComponentes.get(item) !== undefined) {
      roteiroEmEdicao.visibilidadeComponentes.set(item, !roteiroEmEdicao.visibilidadeComponentes.get(item));
    } else
      roteiroEmEdicao.visibilidadeComponentes.set(item, true);
  }
  return {
    exibicoes,
    alternarVisibilidade,
    roteiroEmEdicao
  };
});