import {defineStore} from 'pinia';
import {RoteiroProposicao, RoteiroProposicaoInicial} from '@/views/ordemDia/types/Proposicao';
import {reactive} from 'vue';

export const useModeloStore = defineStore('modelo', () => {
  let roteiroProposicao = reactive<RoteiroProposicao>({...RoteiroProposicaoInicial});


  function $reset() {
    Object.assign(roteiroProposicao, {...RoteiroProposicaoInicial});
    console.log("reset modelo", roteiroProposicao);
  }

  return {
    roteiroProposicao,
    $reset
  }
});