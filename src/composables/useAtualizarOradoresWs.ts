import {computed, Ref} from 'vue';
import WebSocketService from '@/services/WebsocketService';
import {Orador, TipoListaOrador} from '@/views/orador/types/Orador';
import RoteiroPresidente from '@/views/roteiro/domain/roteiro';
import pako from 'pako';

export type OradorMessage = {
  sessionId?: string;
  oradores: string;
  tipoListaOrador: TipoListaOrador;
  indexSessao: number;
  indexSubsessao: number;
  indexProposicao: number;
};

export type EnviarMensagemAtualizarOradoresType = (
  message: OradorMessage
) => void;

export type HandleMessagemAtualizarOradoresType = (
  message: OradorMessage
) => void;

export function decodeOradores(base64String: string): Orador[] {
  try {
    const binaryString = atob(base64String);
    const byteArray = new Uint8Array(binaryString.length);

    for (let i = 0; i < binaryString.length; i++) {
      byteArray[i] = binaryString.charCodeAt(i);
    }

    const decompressedData = pako.inflate(byteArray, {to: 'string'});
    return JSON.parse(decompressedData) as Orador[];
  } catch (error) {
    console.error('Erro ao decodificar os oradores:', error);
    return [];
  }
}

export function useAtualizarOradoresWs(
  roteiro: RoteiroPresidente,
  sessionId: Ref<string>
): {
  topicoAtualizarOradores: Ref<string>;
  enviarMensagemAtualizarOradores: EnviarMensagemAtualizarOradoresType;
  handleMessagemAtualizarOradores: HandleMessagemAtualizarOradoresType;
} {
  const topicoAtualizarOradores = computed(
    () => `roteiroPresidente/${roteiro.codRoteiroPresidente}/oradores/atualizar`
  );

  const enviarMensagemAtualizarOradores = (message: OradorMessage): void => {
    WebSocketService.sendMessage(topicoAtualizarOradores.value, message);
  };

  const handleMessagemAtualizarOradores = (message: OradorMessage): void => {
    if (message.sessionId === sessionId.value) return;

    const oradoresDecodificados = decodeOradores(message.oradores);
    roteiro.roteiro.ordemDia[message.indexSessao].subsessao[
      message.indexSubsessao
    ].proposicoes[message.indexProposicao].roteiro.oradores[
      message.tipoListaOrador
    ] = oradoresDecodificados;
  };

  return {
    topicoAtualizarOradores,
    enviarMensagemAtualizarOradores,
    handleMessagemAtualizarOradores,
  };
}
