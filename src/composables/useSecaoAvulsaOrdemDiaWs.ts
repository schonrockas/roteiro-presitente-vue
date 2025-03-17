import {useEstadoEdicaoSimultanea} from './useEstadoEdicaoSimultanea';
import WebSocketService from '@/services/WebsocketService';
import {computed, Ref} from 'vue';
import Roteiro from '@/views/roteiro/domain/roteiro';
import {PosSecaoAvulsaoProposicao} from '@/views/ordemDia/types/Proposicao';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';

export type SecaoAvulsaMessage = {
  uuid: string;
  titulo: string;
  valor: string;
  sessionId: string;
  indexSessao: number;
  indexSubsessao: number;
  indexProposicao: number;
  tipoSecaoAvulsa: PosSecaoAvulsaoProposicao;
  nomeUsuarioEditor: string;
};

export type SecaoAvulsaExclusaoMessage = {
  indexSecao: number;
  uuid: string;
  sessionId: string;
  indexSessao: number;
  indexSubsessao: number;
  indexProposicao: number;
  tipoSecaoAvulsa: PosSecaoAvulsaoProposicao;
};

const {emEdicao, contador, adicionarMensagemEdicaoOrdemDia} =
  useEstadoEdicaoSimultanea();

export type EnviarAtualizacaoSecaoAvulsaOrdemDiaType = (
  msgSecaoAvulsaOrdemDia: SecaoAvulsaMessage
) => void;

export type EnviarExclusaoSecaoAvulsaOrdemDiaType = (
  message: SecaoAvulsaExclusaoMessage
) => void;

export type HandleMensagemOrdemDiaSecaoAvulsaType = (
  message: SecaoAvulsaMessage
) => void;

export type HandleExcluirSecaoOrdemDiaType = (
  message: SecaoAvulsaExclusaoMessage
) => void;

export function useSecaoAvulsaOrdemDiaWs(
  roteiro: Roteiro,
  sessionId: Ref<string>
): {
  topicoSecaoAvulsaOrdemDia: Ref<string>;
  topicoExclusaoSecaoAvulsaOrdemDia: Ref<string>;
  enviarAtualizacaoSecaoAvulsaOrdemDia: EnviarAtualizacaoSecaoAvulsaOrdemDiaType;
  enviarExclusaoSecaoAvulsaOrdemDia: EnviarExclusaoSecaoAvulsaOrdemDiaType;
  handleMensagemOrdemDiaSecaoAvulsa: HandleMensagemOrdemDiaSecaoAvulsaType;
  handleExcluirSecaoOrdemDia: HandleExcluirSecaoOrdemDiaType;
} {
  const topicoSecaoAvulsaOrdemDia = computed(
    () =>
      `roteiroPresidente/${roteiro.codRoteiroPresidente}/ordemDia/secaoAvulsa/atualizar`
  );

  const topicoExclusaoSecaoAvulsaOrdemDia = computed(
    () =>
      `roteiroPresidente/${roteiro.codRoteiroPresidente}/ordemDia/secaoAvulsa/excluir`
  );

  const usuarioLogado = useUsuarioStore().usuarioLogado;

  const enviarAtualizacaoSecaoAvulsaOrdemDia = (
    msgSecaoAvulsaOrdemDia: SecaoAvulsaMessage
  ): void => {
    if (roteiro.codRoteiroPresidente) {
      WebSocketService.sendMessage(topicoSecaoAvulsaOrdemDia.value, {
        ...msgSecaoAvulsaOrdemDia,
        nomeUsuarioEditor: usuarioLogado?.nomeUsuarioFormatado(),
      });
    }
  };

  const handleMensagemOrdemDiaSecaoAvulsa = (
    message: SecaoAvulsaMessage
  ): void => {
    if (message.sessionId !== sessionId.value) {
      contador.value = 0;
      emEdicao.value = true;
      const proposicao =
        roteiro.roteiro.ordemDia[message.indexSessao].subsessao[
          message.indexSubsessao
        ].proposicoes[message.indexProposicao];

      const secaoAvulsa = {
        uuid: message.uuid,
        titulo: message.titulo,
        valor: message.valor,
        isVisivel: true,
      };

      const secoesAvulsas =
        proposicao.roteiro.secoesAvulsas[message.tipoSecaoAvulsa];

      const secaoExistente = secoesAvulsas.filter(
        (secao) => secao.uuid === secaoAvulsa.uuid
      );

      if (secaoExistente.length > 0) {
        secaoExistente[0].titulo = secaoAvulsa.titulo;
        secaoExistente[0].valor = secaoAvulsa.valor;
      } else {
        secoesAvulsas.push(secaoAvulsa);
      }

      adicionarMensagemEdicaoOrdemDia(message.uuid, message.nomeUsuarioEditor);
    }
  };

  const enviarExclusaoSecaoAvulsaOrdemDia = (
    message: SecaoAvulsaExclusaoMessage
  ): void => {
    if (roteiro?.codRoteiroPresidente) {
      WebSocketService.sendMessage(
        topicoExclusaoSecaoAvulsaOrdemDia.value,
        message
      );
    }
  };

  const handleExcluirSecaoOrdemDia = (
    message: SecaoAvulsaExclusaoMessage
  ): void => {
    if (message.sessionId !== sessionId.value) {
      const proposicao =
        roteiro.roteiro.ordemDia[message.indexSessao].subsessao[
          message.indexSubsessao
        ].proposicoes[message.indexProposicao];

      if (proposicao) {
        proposicao.roteiro.secoesAvulsas[message.tipoSecaoAvulsa].splice(
          message.indexSecao,
          1
        );
      }
    }
  };

  return {
    topicoSecaoAvulsaOrdemDia,
    topicoExclusaoSecaoAvulsaOrdemDia,
    enviarAtualizacaoSecaoAvulsaOrdemDia,
    enviarExclusaoSecaoAvulsaOrdemDia,
    handleMensagemOrdemDiaSecaoAvulsa,
    handleExcluirSecaoOrdemDia,
  };
}
