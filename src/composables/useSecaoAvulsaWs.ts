import WebSocketService from '@/services/WebsocketService';
import {computed, Ref} from 'vue';
import {useEstadoEdicaoSimultanea} from './useEstadoEdicaoSimultanea';
import Roteiro, {TipoSecaoAvulsaRoteiro} from '@/views/roteiro/domain/roteiro';
import {SecaoRoteiro} from '@/core/secaoRoteiro';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';

const {emEdicao, contador, adicionarMensagemEdicaoRoteiro} =
  useEstadoEdicaoSimultanea();

export type SecaoAvulsaMessage = {
  uuid: string;
  titulo: string;
  valor: string;
  sessionId: string;
  tipoSecaoAvulsa: TipoSecaoAvulsaRoteiro;
  nomeUsuarioEditor: string;
};

export type SecaoAvulsaExclusaoMessage = {
  indexSecao: number;
  uuid: string;
  sessionId: string;
  tipoSecaoAvulsa: TipoSecaoAvulsaRoteiro;
};

export function useSecaoAvulsaWs(
  roteiro: Roteiro,
  sessionId: Ref<string>
): {
  topicoSecaoAvulsa: Ref<string>;
  topicoSecaoAvulsaExcluir: Ref<string>;
  enviarAtualizacaoSecaoAvulsa: (
    secaoAvulsa: SecaoRoteiro,
    tipoSecaoAvulsa: TipoSecaoAvulsaRoteiro
  ) => void;
  enviarExclusaoSecaoAvulsa: (
    indexSecao: number,
    uuid: string,
    tipoSecaoAvulsa: TipoSecaoAvulsaRoteiro
  ) => void;
  handleMensagemSecaoAvulsa: (message: SecaoAvulsaMessage) => void;
  handleExclusaoSecaoAvulsa: (message: SecaoAvulsaExclusaoMessage) => void;
} {
  const topicoSecaoAvulsa = computed(
    () =>
      `roteiroPresidente/${roteiro?.codRoteiroPresidente}/secaoAvulsa/atualizar`
  );

  const topicoSecaoAvulsaExcluir = computed(
    () =>
      `roteiroPresidente/${roteiro?.codRoteiroPresidente}/secaoAvulsa/excluir`
  );

  const usuarioLogado = useUsuarioStore().usuarioLogado;

  const enviarAtualizacaoSecaoAvulsa = (
    secaoAvulsa: SecaoRoteiro,
    tipoSecaoAvulsa: TipoSecaoAvulsaRoteiro
  ): void => {
    if (roteiro?.codRoteiroPresidente) {
      WebSocketService.sendMessage(topicoSecaoAvulsa.value, {
        uuid: secaoAvulsa.uuid,
        titulo: secaoAvulsa.titulo,
        valor: secaoAvulsa.valor,
        tipoSecaoAvulsa,
        nomeUsuarioEditor: usuarioLogado?.nomeUsuarioFormatado(),
      });
    }
  };

  const handleMensagemSecaoAvulsa = (message: SecaoAvulsaMessage): void => {
    if (message.sessionId !== sessionId.value) {
      contador.value = 0;
      emEdicao.value = true;
      roteiro.atualizarSecaoAvulsa(
        {
          uuid: message.uuid,
          valor: message.valor,
          titulo: message.titulo,
          isVisivel: true,
        },
        message.tipoSecaoAvulsa
      );
      adicionarMensagemEdicaoRoteiro(message.uuid, message.nomeUsuarioEditor);
    }
  };

  const enviarExclusaoSecaoAvulsa = (
    indexSecao: number,
    uuid: string,
    tipoSecaoAvulsa: TipoSecaoAvulsaRoteiro
  ): void => {
    if (roteiro?.codRoteiroPresidente) {
      WebSocketService.sendMessage(topicoSecaoAvulsaExcluir.value, {
        indexSecao,
        uuid,
        tipoSecaoAvulsa,
      });
    }
  };

  const handleExclusaoSecaoAvulsa = (
    message: SecaoAvulsaExclusaoMessage
  ): void => {
    if (message.sessionId !== sessionId.value) {
      roteiro.removerSecaoAvulsa(message.indexSecao, message.tipoSecaoAvulsa);
    }
  };

  return {
    topicoSecaoAvulsa,
    topicoSecaoAvulsaExcluir,
    enviarAtualizacaoSecaoAvulsa,
    enviarExclusaoSecaoAvulsa,
    handleMensagemSecaoAvulsa,
    handleExclusaoSecaoAvulsa,
  };
}
