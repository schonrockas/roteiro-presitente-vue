import Roteiro from '@/models/roteiro';
import { defineStore } from 'pinia';
import { computed, reactive, ref } from 'vue';

export const useRoteiroStore = defineStore('roteiro', () => {

  

  const exibicoes = reactive<{ [key: string]: boolean }>({});
  const roteiroEmEdicao = reactive<Roteiro>(new Roteiro());
  const secoesAvulsasMenu = reactive<{ uuid: string, titulo: string }[]>([]);
  const visibilidadeColapsos = reactive<Record<string, boolean>>({});

  function adicionarSecaoAvulsaMenu(secao: { uuid: string, titulo: string }) {
    secoesAvulsasMenu.push(secao);
  }

  function removerSecaoAvulsaMenu(uuid: string) {
    const index = secoesAvulsasMenu.findIndex(secao => secao.uuid === uuid);
    if (index !== -1) {
      secoesAvulsasMenu.splice(index, 1);
    }
  }
 
  const alterarVisibilidadeMenuLateral = (id: string, visivel: boolean) => {
    return visibilidadeColapsos[id] = visivel; // Atualiza o estado de visibilidade do colapso
  };

  const sessionId = ref('');

  function alternarVisibilidade(item: string) {
    const componente = roteiroEmEdicao.visibilidadeComponentes.find(c => c.elemento === item);

    if (componente) {
      componente.visivel = !componente.visivel;
    } else {
      roteiroEmEdicao.visibilidadeComponentes.push({ elemento: item, visivel: false });
    }
  }

  function recuperarVisibilidade(item: string) {
    const componente = roteiroEmEdicao.visibilidadeComponentes.find(c => c.elemento === item);
    return componente ? componente.visivel : true;
  }

  function $reset() {
    Object.assign(roteiroEmEdicao, new Roteiro());
  }

  const isEdicao = computed(() => {
    return roteiroEmEdicao.codRoteiroPresidente !== null && roteiroEmEdicao.codRoteiroPresidente !== undefined;
  });

  return {
    sessionId,
    isEdicao,
    $reset,
    exibicoes,
    alternarVisibilidade,
    roteiroEmEdicao,
    recuperarVisibilidade,
    secoesAvulsasMenu,
    adicionarSecaoAvulsaMenu,
    removerSecaoAvulsaMenu,
    alterarVisibilidadeMenuLateral,
    visibilidadeColapsos
  };
});