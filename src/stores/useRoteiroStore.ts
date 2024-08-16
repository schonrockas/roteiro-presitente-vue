import { defineStore } from 'pinia';
import { reactive } from 'vue';

export const useRoteiroStore = defineStore('roteiro', () => {
  const exibicoes = reactive<{ [key: string]: boolean }>({});

  function alternarVisibilidade(item: string) {
    if (!(item in exibicoes)) {
      exibicoes[item] = false;
    }
    exibicoes[item] = !exibicoes[item];
    // console.log(JSON.stringify(exibicoes, null, 2));
  }

  return {
    exibicoes,
    alternarVisibilidade,
  };
});
