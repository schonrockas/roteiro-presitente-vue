import WebsocketService from '@/services/WebsocketService';
import {computed, ComputedRef} from 'vue';
import Roteiro from '@/views/roteiro/domain/roteiro';
import {useEstadoEdicaoSimultanea} from '@/composables/useEstadoEdicaoSimultanea';

export type MensagemVisibilidade = {
  idCampo: string;
  isVisivel: boolean;
  sessionId: string;
};

const {sessionId} = useEstadoEdicaoSimultanea();

export function useVisibilidade(roteiro: Roteiro): {
  topicoVisibilidade: ComputedRef<string>;
  enviarMensagemVisibilidade: (id: string, visivel: boolean) => void;
  handleMensagemVisibilidade: (mensagem: MensagemVisibilidade) => void;
} {
  const topicoVisibilidade = computed(
    () =>
      `roteiroPresidente/${roteiro?.codRoteiroPresidente}/visibilidade/atualizar`
  );

  const enviarMensagemVisibilidade = (id: string, visivel: boolean): void => {
    WebsocketService.sendMessage(topicoVisibilidade.value, {
      idCampo: id,
      isVisivel: visivel,
    });
  };

  const handleMensagemVisibilidade = (mensagem: MensagemVisibilidade): void => {
    if (mensagem.sessionId === sessionId.value) return;
    roteiro.setVisibilidadeComponente(mensagem.idCampo, mensagem.isVisivel);
  };

  return {
    topicoVisibilidade,
    enviarMensagemVisibilidade,
    handleMensagemVisibilidade,
  };
}
