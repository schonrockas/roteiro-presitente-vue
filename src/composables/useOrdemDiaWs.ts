import {computed, Ref} from 'vue';
import {useEstadoEdicaoSimultanea} from './useEstadoEdicaoSimultanea';
import WebSocketService from '@/services/WebsocketService';
import Roteiro from '@/views/roteiro/domain/roteiro';
import {SecaoRoteiro} from '@/core/secaoRoteiro';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';

const {emEdicao, contador, adicionarMensagemEdicaoOrdemDia} =
  useEstadoEdicaoSimultanea();

export type OrdemDoDiaMessage = {
  sessionId: string;
  indexSessao: number;
  indexSubsessao: number;
  indexProposicao: number;
  uuidSecaoRoteiro: string;
  valor: string;
  nomeUsuarioEditor: string;
};

export type EnviarAtualizacaoOrdemDiaType = (
  msgOrdemDia: OrdemDoDiaMessage
) => void;

export type HandleMensagemOrdemDiaType = (message: OrdemDoDiaMessage) => void;

export function useOrdemDiaWs(
  roteiro: Roteiro,
  sessionId: Ref<string>
): {
  topicoOrdemDia: Ref<string>;
  enviarAtualizacaoOrdemDia: EnviarAtualizacaoOrdemDiaType;
  handleMensagemOrdemDia: HandleMensagemOrdemDiaType;
} {
  const topicoOrdemDia = computed(
    () =>
      `roteiroPresidente/${roteiro?.codRoteiroPresidente}/ordemDia/atualizar`
  );

  const usuarioLogado = useUsuarioStore().usuarioLogado;

  const enviarAtualizacaoOrdemDia = (msgOrdemDia: OrdemDoDiaMessage): void => {
    if (roteiro?.codRoteiroPresidente) {
      WebSocketService.sendMessage(topicoOrdemDia.value, {
        ...msgOrdemDia,
        nomeUsuarioEditor: usuarioLogado?.nomeUsuarioFormatado(),
      });
    }
  };

  const handleMensagemOrdemDia = (message: OrdemDoDiaMessage): void => {
    if (message.sessionId !== sessionId.value) {
      contador.value = 0;
      emEdicao.value = true;
      const roteiroProposicao =
        roteiro.roteiro.ordemDia[message.indexSessao].subsessao[
          message.indexSubsessao
        ].proposicoes[message.indexProposicao].roteiro;

      const updateSecaoRoteiro = (secao: SecaoRoteiro | null): void => {
        if (secao && secao.uuid === message.uuidSecaoRoteiro) {
          secao.valor = message.valor;
        }
      };

      for (const key in roteiroProposicao) {
        if (Object.prototype.hasOwnProperty.call(roteiroProposicao, key)) {
          const value = roteiroProposicao[key];
          if (roteiro.isSecaoRoteiro(value)) {
            updateSecaoRoteiro(value);
          }
        }
      }

      adicionarMensagemEdicaoOrdemDia(
        message.uuidSecaoRoteiro,
        message.nomeUsuarioEditor
      );
    }
  };

  return {
    topicoOrdemDia,
    enviarAtualizacaoOrdemDia,
    handleMensagemOrdemDia,
  };
}
