import {defineStore} from 'pinia';
import {
  RoteiroProposicao,
  RoteiroProposicaoInicial,
} from '@/views/ordemDia/types/Proposicao';
import {reactive} from 'vue';
import {Roteiro, roteiroPadrao} from '@/views/roteiro/domain/roteiro';

export const useModeloStore = defineStore('modelo', () => {
  const roteiroProposicao = reactive<RoteiroProposicao>({
    ...RoteiroProposicaoInicial,
  });

  const roteiroPresidente = reactive<Roteiro>({
    ...roteiroPadrao,
  });

  function $reset(): void {
    Object.assign(roteiroProposicao, {...RoteiroProposicaoInicial});
  }

  return {
    roteiroPresidente,
    roteiroProposicao,
    $reset,
  };
});
