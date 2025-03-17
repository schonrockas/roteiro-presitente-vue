import {useEstadoEdicaoSimultanea} from './useEstadoEdicaoSimultanea';
import {computed, Ref} from 'vue';
import WebSocketService from '@/services/WebsocketService';
import Roteiro from '@/views/roteiro/domain/roteiro';
import {
  RoteiroProcedimental,
  TipoProcedimental,
} from '@/views/ordemDia/types/Procedimental';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';

const {emEdicao, contador, adicionarMensagemEdicaoOrdemDia} =
  useEstadoEdicaoSimultanea();

export type AtualizacaoProcedimentalMessage = {
  sessionId: string;
  indexSessao: number;
  indexSubsessao: number;
  indexProposicao: number;
  indexProcedimental: number;
  tipoProcedimental: string;
  uuidSecaoRoteiro: string;
  valor: string;
  nomeUsuarioEditor: string;
};

export type EnviarAtualizacaoProcedimentalType = (
  message: AtualizacaoProcedimentalMessage
) => void;

export type HandleMensagemProcedimentalType = (
  message: AtualizacaoProcedimentalMessage
) => void;

export function useProcedimentalWs(
  roteiro: Roteiro,
  sessionId: Ref<string>
): {
  topicoProcedimental: Ref<string>;
  enviarAtualizacaoProcedimental: EnviarAtualizacaoProcedimentalType;
  handleMensagemProcedimental: HandleMensagemProcedimentalType;
} {
  const topicoProcedimental = computed(
    () =>
      `roteiroPresidente/${roteiro.codRoteiroPresidente}/procedimentais/atualizar`
  );

  const usuarioLogado = useUsuarioStore().usuarioLogado;

  const enviarAtualizacaoProcedimental = (
    message: AtualizacaoProcedimentalMessage
  ): void => {
    if (roteiro.codRoteiroPresidente) {
      WebSocketService.sendMessage(topicoProcedimental.value, {
        ...message,
        nomeUsuarioEditor: usuarioLogado?.nomeUsuarioFormatado(),
      });
    }
  };

  const atualizarCampoRoteiro = (
    nomeUsuarioEditor: string,
    uuidSecaoRoteiro: string,
    roteiroProcedimental: RoteiroProcedimental,
    novoValor: string
  ): void => {
    Object.keys(roteiroProcedimental).forEach((k) => {
      const value = roteiroProcedimental[k];

      if (roteiro.isSecaoRoteiro(value) && value.uuid === uuidSecaoRoteiro) {
        value.valor = novoValor;
        adicionarMensagemEdicaoOrdemDia(value.uuid, nomeUsuarioEditor);
      }
    });
  };

  const handleMensagemProcedimental = (
    message: AtualizacaoProcedimentalMessage
  ): void => {
    if (message.sessionId !== sessionId.value) {
      contador.value = 0;
      emEdicao.value = true;
      const proposicao =
        roteiro.roteiro.ordemDia[message.indexSessao].subsessao[
          message.indexSubsessao
        ].proposicoes[message.indexProposicao];

      if (message.tipoProcedimental === TipoProcedimental.DESTAQUE) {
        const roteiroProcedimental =
          proposicao.roteiro.destaquesRoteiros[message.indexProcedimental];

        if (!roteiroProcedimental) return;

        atualizarCampoRoteiro(
          message.nomeUsuarioEditor,
          message.uuidSecaoRoteiro,
          roteiroProcedimental,
          message.valor
        );
      } else if (proposicao.roteiro.roteirosProcedimentais) {
        const roteirosProcedimental =
          proposicao.roteiro.roteirosProcedimentais[message.tipoProcedimental];

        atualizarCampoRoteiro(
          message.nomeUsuarioEditor,
          message.uuidSecaoRoteiro,
          roteirosProcedimental,
          message.valor
        );
      }
    }
  };

  return {
    topicoProcedimental,
    enviarAtualizacaoProcedimental,
    handleMensagemProcedimental,
  };
}
