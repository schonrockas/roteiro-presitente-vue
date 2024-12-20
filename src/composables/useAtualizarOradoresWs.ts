import {computed, Ref} from 'vue';
import WebSocketService from '@/services/websocketService';
import {Orador, TipoListaOrador} from '@/views/orador/types/Orador';
import RoteiroPresidente from '@/views/roteiro/domain/roteiro';

export type OradorMessage = {
  sessionId?: string;
  oradores: Orador[];
  tipoListaOrador: TipoListaOrador;
  indexSessao: number;
  indexSubsessao: number;
  indexProposicao: number;
};

export function useAtualizarOradoresWs(
  roteiro: RoteiroPresidente,
  sessionId: Ref<string>
): {
  topicoAtualizarOradores: Ref<string>;
  enviarMensagemAtualizarOradores: (message: OradorMessage) => void;
  handleMessagemAtualizarOradores: (message: OradorMessage) => void;
} {
  const topicoAtualizarOradores = computed(
    () => `roteiroPresidente/${roteiro.codRoteiroPresidente}/oradores/atualizar`
  );

  const enviarMensagemAtualizarOradores = (message: OradorMessage): void => {
    WebSocketService.sendMessage(topicoAtualizarOradores.value, message);
  };

  const handleMessagemAtualizarOradores = (message: OradorMessage): void => {
    if (message.sessionId === sessionId.value) return;

    const listaOradores =
      roteiro.roteiro.ordemDia[message.indexSessao].subsessao[
        message.indexSubsessao
      ].proposicoes[message.indexProposicao].roteiro.oradores[
        message.tipoListaOrador
      ];

    console.log(listaOradores);

    Object.assign(listaOradores, message.oradores);
  };

  return {
    topicoAtualizarOradores,
    enviarMensagemAtualizarOradores,
    handleMessagemAtualizarOradores,
  };
}
