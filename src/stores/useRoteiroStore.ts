import RoteiroPresidente from '@/views/roteiro/domain/roteiro';
import Roteiro from '@/views/roteiro/domain/roteiro';
import {defineStore} from 'pinia';
import {computed, reactive} from 'vue';

export const useRoteiroStore = defineStore('roteiro', () => {


  const exibicoes = reactive<{ [key: string]: boolean }>({});
  const roteiroEmEdicao = reactive<Roteiro>(new Roteiro(null, null, null));
  const secoesAvulsasMenu = reactive<{ uuid: string, titulo: string }[]>([]);

  function adicionarSecaoAvulsaMenu(secao: { uuid: string, titulo: string }) {
    secoesAvulsasMenu.push(secao);
  }

  function removerSecaoAvulsaMenu(uuid: string) {
    const index = secoesAvulsasMenu.findIndex(secao => secao.uuid === uuid);
    if (index !== -1) {
      secoesAvulsasMenu.splice(index, 1);
    }
  }

  function $reset() {
    Object.assign(roteiroEmEdicao, new Roteiro(null, null, null));
  }

  const isEdicao = computed(() => {
    return roteiroEmEdicao.codRoteiroPresidente !== null
           && roteiroEmEdicao.codRoteiroPresidente !== undefined;
  });

  return {
    isEdicao,
    $reset,
    exibicoes,
    roteiroEmEdicao,
    secoesAvulsasMenu,
    adicionarSecaoAvulsaMenu,
    removerSecaoAvulsaMenu
  };
});