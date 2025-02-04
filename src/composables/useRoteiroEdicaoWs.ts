import Roteiro from '@/views/roteiro/domain/roteiro';
import {computed, Ref} from 'vue';
import {useEstadoEdicaoSimultanea} from './useEstadoEdicaoSimultanea';
import WebSocketService from '@/services/WebsocketService';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';

const {emEdicao, contador, adicionarMensagemEdicaoRoteiro} =
  useEstadoEdicaoSimultanea();

export type CampoRoteiroMessage = {
  sessionId: string;
  uuidSecaoRoteiro: string;
  valor: string;
  nomeUsuarioEditor: string;
};

export function useRoteiroEdicaoWs(
  roteiro: Roteiro,
  sessionId: Ref<string>
): {
  topicoRoteiroCampo: Ref<string>;
  enviarAtualizacaoCampo: (
    idCampo: string | undefined,
    valorCampo: string | undefined
  ) => void;
  enviarAtualizacaoMotivoCancelamento: (valor: string | undefined) => void;
  handleMensagemRoteiro: (message: CampoRoteiroMessage) => void;
} {
  const topicoRoteiroCampo = computed(
    () => `roteiroPresidente/${roteiro?.codRoteiroPresidente}/atualizar`
  );

  const usuarioLogado = useUsuarioStore().usuarioLogado;

  const enviarAtualizacaoCampo = (
    idCampo: string | undefined,
    valorCampo: string | undefined
  ): void => {
    if (
      roteiro?.codRoteiroPresidente &&
      idCampo !== undefined &&
      idCampo !== null
    ) {
      WebSocketService.sendMessage(topicoRoteiroCampo.value, {
        uuidSecaoRoteiro: idCampo,
        valor: valorCampo,
        nomeUsuarioEditor: usuarioLogado?.nomeUsuarioFormatado(),
      });
    }
  };

  const enviarAtualizacaoMotivoCancelamento = (
    valor: string | undefined
  ): void => {
    if (valor) {
      WebSocketService.sendMessage(topicoRoteiroCampo.value, {
        motivoCancelamento: valor,
      });
    }
  };

  const handleMensagemRoteiro = (message: CampoRoteiroMessage): void => {
    if (message.sessionId !== sessionId.value) {
      contador.value = 0;
      emEdicao.value = true;
      roteiro.atualizarSecaoRoteiro(message.uuidSecaoRoteiro, message.valor);
      adicionarMensagemEdicaoRoteiro(
        message.uuidSecaoRoteiro,
        message.nomeUsuarioEditor
      );
    }
  };

  return {
    topicoRoteiroCampo,
    enviarAtualizacaoCampo,
    enviarAtualizacaoMotivoCancelamento,
    handleMensagemRoteiro,
  };
}
