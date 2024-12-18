import {defineStore} from 'pinia';
import {
  RoteiroProposicao,
  RoteiroProposicaoInicial,
} from '@/views/ordemDia/types/Proposicao';
import {reactive} from 'vue';

export const useModeloStore = defineStore('modelo', () => {
  const roteiroProposicao = reactive<RoteiroProposicao>({
    ...RoteiroProposicaoInicial,
  });

  function $reset(): void {
    Object.assign(roteiroProposicao, {...RoteiroProposicaoInicial});
  }

  return {
    roteiroProposicao,
    $reset,
  };
});
