import Roteiro from '@/models/roteiro';
import { defineStore } from 'pinia';
import { computed, reactive, ref } from 'vue';

export const useRoteiroStore = defineStore('roteiro', () => {

  const exibicoes = reactive<{ [key: string]: boolean }>({});

  const roteiroEmEdicao = reactive<Roteiro>(new Roteiro());

  const sessionId = ref('');

  function alternarVisibilidade(item: string) {
      roteiroEmEdicao.visibilidadeComponentes.push({'elemento': item, 'visivel': !recuperarVisibilidade(item)});
  }

  function recuperarVisibilidade(item: string) {
    const componente = roteiroEmEdicao.visibilidadeComponentes.find(c => c.elemento === item);
    return componente ? componente.visivel : true;
  }

  function $reset() {
    Object.assign(roteiroEmEdicao, new Roteiro());
  }

  const isEdicao = computed(() => {return roteiroEmEdicao.codRoteiroPresidente !== null && roteiroEmEdicao.codRoteiroPresidente !== undefined});

  return {
    sessionId,
    isEdicao,
    $reset,
    exibicoes,
    alternarVisibilidade,
    roteiroEmEdicao,
    recuperarVisibilidade
  };
});