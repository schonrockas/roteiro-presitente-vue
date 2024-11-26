import WebsocketService from '@/services/websocketService';
import {computed} from 'vue';
import Roteiro from '@/views/roteiro/domain/roteiro';
import {useEstadoEdicaoSimultanea} from '@/composables/useEstadoEdicaoSimultanea';

export type MensagemVisibilidade = {
  idCampo: string;
  isVisivel: boolean;
  sessionId: string;
}

const {sessionId} = useEstadoEdicaoSimultanea();

export function useVisibilidade(roteiro: Roteiro) {
    const topicoVisibilidade = computed(
      () => `roteiroPresidente/${roteiro?.codRoteiroPresidente}/visibilidade/atualizar`
    );

    const enviarMensagemVisibilidade = (id: string, visivel: boolean) => {
      WebsocketService.sendMessage(topicoVisibilidade.value, {
        idCampo: id,
        isVisivel: visivel
      });
    }

    const handleMensagemVisibilidade = (mensagem: MensagemVisibilidade) => {
      if(mensagem.sessionId === sessionId.value) return;
      roteiro.setVisibilidadeComponente(mensagem.idCampo, mensagem.isVisivel);
    }



    return {
      topicoVisibilidade,
      enviarMensagemVisibilidade,
      handleMensagemVisibilidade
    };
}