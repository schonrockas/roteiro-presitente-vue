import {defineStore} from 'pinia';
import {
  RoteiroProposicao,
  RoteiroProposicaoInicial,
} from '@/views/ordemDia/types/Proposicao';
import {reactive, ref} from 'vue';
import {Roteiro} from '@/views/roteiro/domain/roteiro';
import {RoteiroDestaques, RoteiroProcedimental} from '@/views/ordemDia/types/Procedimental';

export const useModeloStore = defineStore('modelo', () => {
  const roteiroProposicao = reactive<RoteiroProposicao>({
    ...RoteiroProposicaoInicial,
  });

  const roteiroPresidente = ref<Roteiro | null>(null);

  const roteiroProcedimental = ref<RoteiroProcedimental | null>(null);

  const roteiroDestaques = ref<RoteiroDestaques | null>(null);

  function $reset(): void {
    Object.assign(roteiroProposicao, {...RoteiroProposicaoInicial});
    roteiroProcedimental.value = null;
    roteiroDestaques.value = null;
    roteiroPresidente.value = null;
  }

  return {
    roteiroPresidente,
    roteiroProposicao,
    roteiroProcedimental,
    roteiroDestaques,
    $reset,
  };
});
