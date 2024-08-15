import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useRoteiroStore = defineStore('roteiro', () => {
  
  const exibirAbertura = ref(true);
  // quero criar um map de exibicoes
  const exibicoes = new Map<string, boolean>();

  function alternarVisibilidadeAbertura() {
    exibirAbertura.value = !exibirAbertura.value;
  }

  return {
    exibirAbertura,
    alternarVisibilidadeAbertura,
    exibicoes
  };
});