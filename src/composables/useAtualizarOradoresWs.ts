import {computed, Ref} from 'vue';
import WebSocketService from '@/services/websocketService';

export function useAtualizarOradoresWs(
  codRoteiro: number,
  sessionId: Ref<string>
): {
  topicoAtualizarOradores: Ref<string>;
  enviarMensagemAtualizarOradores: () => void;
} {
  const topicoAtualizarOradores = computed(
    () => `roteiroPresidente/${codRoteiro}/oradores/atualizar`
  );

  const enviarMensagemAtualizarOradores = (): void => {
    const message = {
      type: 'REQUEST_UPDATE',
      sessionId: sessionId.value,
    };
    WebSocketService.sendMessage(topicoAtualizarOradores.value, message);
  };

  return {
    topicoAtualizarOradores,
    enviarMensagemAtualizarOradores,
  };
}
