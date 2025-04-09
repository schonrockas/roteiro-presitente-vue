import WebSocketService from '@/services/WebsocketService';
import {
  dadosEdicao,
  useEstadoEdicaoSimultanea,
} from '@/composables/useEstadoEdicaoSimultanea';
import {
  EnviarMensagemAtualizarSlidesType,
  EnviarMensagemAvancarSlideType,
  useHandleApresentacao,
} from '@/composables/useHandleApresentacao';
import {useOradorWs} from '@/composables/useOradorWs';
import {
  EnviarAtualizacaoOrdemDiaType,
  useOrdemDiaWs,
} from '@/composables/useOrdemDiaWs';
import {
  EnviarAtualizacaoProcedimentalType,
  useProcedimentalWs,
} from '@/composables/useProcedimentalWs';
import {
  EnviarAtualizacaoCampoType,
  useRoteiroEdicaoWs,
} from '@/composables/useRoteiroEdicaoWs';
import {
  EnviarAtualizacaoSecaoAvulsaOrdemDiaType,
  EnviarExclusaoSecaoAvulsaOrdemDiaType,
  useSecaoAvulsaOrdemDiaWs,
} from '@/composables/useSecaoAvulsaOrdemDiaWs';
import {
  EnviarAtualizacaoSecaoAvulsaType,
  EnviarExclusaoSecaoAvulsaType,
  useSecaoAvulsaWs,
} from '@/composables/useSecaoAvulsaWs';
import {useVisibilidade} from '@/composables/useVisibilidadeWs';
import {
  EnviarMensagemAtualizarOradoresType,
  useAtualizarOradoresWs,
} from '@/composables/useAtualizarOradoresWs';
import {ref, watch, Ref} from 'vue';
import {useCustomToast} from '@/utils/messageToast';
import RoteiroPresidente from '../domain/roteiro';

export type SetupWebSocketConnectionType = () => Promise<void>;
export type CleanupWebSocketType = () => void;

export function useRoteiroWebSocket(
  roteiroEmEdicao: RoteiroPresidente,
  isEdicao: Ref<boolean>
): {
  sessionId: Ref<string>;
  estadoSecoesRoteiro: Ref<Map<string, dadosEdicao>>;
  isApresentando: Ref<boolean>;
  secaoRoteiroEmApresentacao: Ref<string | undefined>;
  enviarAtualizacaoCampo: EnviarAtualizacaoCampoType;
  enviarAtualizacaoSecaoAvulsa: EnviarAtualizacaoSecaoAvulsaType;
  enviarExclusaoSecaoAvulsa: EnviarExclusaoSecaoAvulsaType;
  enviarAtualizacaoOrdemDia: EnviarAtualizacaoOrdemDiaType;
  enviarAtualizacaoSecaoAvulsaOrdemDia: EnviarAtualizacaoSecaoAvulsaOrdemDiaType;
  enviarExclusaoSecaoAvulsaOrdemDia: EnviarExclusaoSecaoAvulsaOrdemDiaType;
  enviarAtualizacaoProcedimental: EnviarAtualizacaoProcedimentalType;
  enviarMensagemAvancarSlide: EnviarMensagemAvancarSlideType;
  enviarMensagemAtualizarSlides: EnviarMensagemAtualizarSlidesType;
  enviarMensagemAtualizarOradores: EnviarMensagemAtualizarOradoresType;
  setupWebSocketConnection: SetupWebSocketConnectionType;
  cleanupWebSocket: CleanupWebSocketType;
} {
  const msg = useCustomToast();
  const sessionId = ref('');

  const {
    estadoSecoesRoteiro,
    contador,
    emEdicao,
    resetarEstadoSecoesRoteiro,
    setarSessionId,
  } = useEstadoEdicaoSimultanea();

  const {enviarAtualizacaoCampo, handleMensagemRoteiro, topicoRoteiroCampo} =
    useRoteiroEdicaoWs(roteiroEmEdicao, sessionId);

  const {
    enviarAtualizacaoSecaoAvulsa,
    handleMensagemSecaoAvulsa,
    topicoSecaoAvulsaExcluir,
    handleExclusaoSecaoAvulsa,
    enviarExclusaoSecaoAvulsa,
    topicoSecaoAvulsa,
  } = useSecaoAvulsaWs(roteiroEmEdicao, sessionId);

  const {handleMensagemOrdemDia, enviarAtualizacaoOrdemDia, topicoOrdemDia} =
    useOrdemDiaWs(roteiroEmEdicao, sessionId);

  const {
    enviarAtualizacaoSecaoAvulsaOrdemDia,
    handleMensagemOrdemDiaSecaoAvulsa,
    topicoSecaoAvulsaOrdemDia,
    topicoExclusaoSecaoAvulsaOrdemDia,
    handleExcluirSecaoOrdemDia,
    enviarExclusaoSecaoAvulsaOrdemDia,
  } = useSecaoAvulsaOrdemDiaWs(roteiroEmEdicao, sessionId);

  const {
    enviarAtualizacaoProcedimental,
    handleMensagemProcedimental,
    topicoProcedimental,
  } = useProcedimentalWs(roteiroEmEdicao, sessionId);

  const {
    isApresentando,
    secaoRoteiroEmApresentacao,
    enviarMensagemAvancarSlide,
    handleMensagemApresentacao,
    topicoApresentacao,
    $resetCamposApresentacao,
    enviarMensagemAck,
    enviarMensagemAtualizarSlides,
  } = useHandleApresentacao(roteiroEmEdicao);

  const {handleMessagemOrador, topicoOrador} = useOradorWs(
    roteiroEmEdicao,
    sessionId
  );

  const {
    topicoAtualizarOradores,
    enviarMensagemAtualizarOradores,
    handleMessagemAtualizarOradores,
  } = useAtualizarOradoresWs(roteiroEmEdicao, sessionId);

  const {topicoVisibilidade, handleMensagemVisibilidade} =
    useVisibilidade(roteiroEmEdicao);

  let intervalId: number | null = null;

  watch(contador, (novoValor) => {
    if (emEdicao.value && novoValor >= 5) {
      contador.value = 0;
      emEdicao.value = false;
      resetarEstadoSecoesRoteiro();
    }
  });

  const setupWebSocketConnection = (): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (isEdicao.value && roteiroEmEdicao.codRoteiroPresidente) {
        WebSocketService.connect()
          .then((id) => {
            sessionId.value = id;
            setarSessionId(sessionId.value);

            // Subscribe to all topics
            WebSocketService.subscribe(
              topicoRoteiroCampo.value,
              handleMensagemRoteiro
            );
            WebSocketService.subscribe(
              topicoOrdemDia.value,
              handleMensagemOrdemDia
            );
            WebSocketService.subscribe(
              topicoSecaoAvulsa.value,
              handleMensagemSecaoAvulsa
            );
            WebSocketService.subscribe(
              topicoSecaoAvulsaOrdemDia.value,
              handleMensagemOrdemDiaSecaoAvulsa
            );
            WebSocketService.subscribe(
              topicoProcedimental.value,
              handleMensagemProcedimental
            );
            WebSocketService.subscribe(
              topicoApresentacao.value,
              handleMensagemApresentacao
            );
            WebSocketService.subscribe(
              topicoOrador.value,
              handleMessagemOrador
            );
            WebSocketService.subscribe(
              topicoSecaoAvulsaExcluir.value,
              handleExclusaoSecaoAvulsa
            );
            WebSocketService.subscribe(
              topicoExclusaoSecaoAvulsaOrdemDia.value,
              handleExcluirSecaoOrdemDia
            );
            WebSocketService.subscribe(
              topicoVisibilidade.value,
              handleMensagemVisibilidade
            );
            WebSocketService.subscribe(
              topicoAtualizarOradores.value,
              handleMessagemAtualizarOradores
            );

            enviarMensagemAck();

            intervalId = window.setInterval(() => {
              if (emEdicao.value) {
                contador.value += 1;
              }
            }, 1000);
            resolve();
          })
          .catch((error) => {
            msg.showError('Erro ao tentar estabelecer conexão via websocket.');
            reject(error);
          });
      } else {
        resolve();
      }
    });
  };

  const cleanupWebSocket = (): void => {
    WebSocketService.disconnect();
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    $resetCamposApresentacao();
  };

  return {
    sessionId,
    estadoSecoesRoteiro,
    isApresentando,
    secaoRoteiroEmApresentacao,
    enviarAtualizacaoCampo,
    enviarAtualizacaoSecaoAvulsa,
    enviarExclusaoSecaoAvulsa,
    enviarAtualizacaoOrdemDia,
    enviarAtualizacaoSecaoAvulsaOrdemDia,
    enviarExclusaoSecaoAvulsaOrdemDia,
    enviarAtualizacaoProcedimental,
    enviarMensagemAvancarSlide,
    enviarMensagemAtualizarSlides,
    enviarMensagemAtualizarOradores,
    setupWebSocketConnection,
    cleanupWebSocket,
  };
}
