import {defineStore} from 'pinia';
import {
  RoteiroProposicao,
  RoteiroProposicaoInicial,
} from '@/views/ordemDia/types/Proposicao';
import {reactive, ref} from 'vue';
import {Roteiro} from '@/views/roteiro/domain/roteiro';
import {RoteiroProcedimental} from '@/views/ordemDia/types/Procedimental';

export const useModeloStore = defineStore('modelo', () => {
  const roteiroProposicao = reactive<RoteiroProposicao>({
    ...RoteiroProposicaoInicial,
  });

  const roteiroPresidente = ref<Roteiro | null>(null);

  const roteiroProcedimental = ref<RoteiroProcedimental | null>(null);

  function $reset(): void {
    Object.assign(roteiroProposicao, {...RoteiroProposicaoInicial});
  }

  return {
    roteiroPresidente,
    roteiroProposicao,
    roteiroProcedimental,
    $reset,
  };
});
