import Roteiro from '@/models/roteiro';
import { defineStore } from 'pinia';
import { computed, reactive } from 'vue';

export const useRoteiroStore = defineStore('roteiro', () => {

  const exibicoes = reactive<{ [key: string]: boolean }>({});

  const roteiroEmEdicao = reactive<Roteiro>(new Roteiro());

  function alternarVisibilidade(item: string) {
      roteiroEmEdicao.visibilidadeComponentes.set(item, !recuperarVisibilidade(item));
  }

  function recuperarVisibilidade(item: string) {
    return (roteiroEmEdicao.visibilidadeComponentes.get(item) === undefined) ? true : roteiroEmEdicao.visibilidadeComponentes.get(item);
  }

  function $reset() {
    Object.assign(roteiroEmEdicao, new Roteiro());
  }

  const isEdicao = computed(() => {return roteiroEmEdicao.codRoteiroPresidente !== null && roteiroEmEdicao.codRoteiroPresidente !== undefined});

  

  return {
    isEdicao,
    $reset,
    exibicoes,
    alternarVisibilidade,
    roteiroEmEdicao,
    recuperarVisibilidade
  };
});