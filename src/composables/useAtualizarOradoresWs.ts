import {computed, Ref} from 'vue';
import WebSocketService from '@/services/websocketService';

export type Orador = {
  tipoLista: string;
  posicao: number;
  nomeOrador: string;
  situacao: string;
  sigPartido: string;
  nomeBlocoFederacao: string;
  sigUF: string;
  isFavoravel: boolean;
}

export type OradorMessage = {
  uuidRoteiroProposicao: string;
  oradores: Orador[];
  tipoLista: string;
  codProposicao : number;
  indexSessao : number;
  indexSubsessao : number;
  indexProposicao: number;
}

export function useAtualizarOradoresWs(
  codRoteiro: number): {
  topicoAtualizarOradores: Ref<string>;
  enviarMensagemAtualizarOradores: (message: OradorMessage) => void;
} {
  const topicoAtualizarOradores = computed(
    () => `roteiroPresidente/${codRoteiro}/oradores/atualizar`
  );

  const enviarMensagemAtualizarOradores = (message: OradorMessage): void => {
    WebSocketService.sendMessage(topicoAtualizarOradores.value, message);
  };

  return {
    topicoAtualizarOradores,
    enviarMensagemAtualizarOradores,
  };
}
