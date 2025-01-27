import Roteiro from '@/views/roteiro/domain/roteiro';
import {defineStore} from 'pinia';
import {computed, reactive} from 'vue';

export const useRoteiroStore = defineStore('roteiro', () => {
  const roteiroEmEdicao = reactive<Roteiro>(
    new Roteiro(null, null, null, null)
  );

  function $reset(): void {
    Object.assign(roteiroEmEdicao, new Roteiro(null, null, null, null));
  }

  const isEdicao = computed(() => {
    return (
      roteiroEmEdicao.codRoteiroPresidente !== null &&
      roteiroEmEdicao.codRoteiroPresidente !== undefined
    );
  });

  return {
    isEdicao,
    $reset,
    roteiroEmEdicao,
  };
});
