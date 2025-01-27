import {computed, ComputedRef, ref} from 'vue';
import WebSocketService from '@/services/WebsocketService';
import Roteiro from '@/views/roteiro/domain/roteiro';
import {SecaoRoteiro} from '@/core/secaoRoteiro';

export type ApresentacaoMessage = {
  sessionId: string;
  uuidSecaoRoteiro: string;
};

export type AvancarSlideMessage = {
  sessionId?: string;
  uuidSecaoRoteiro?: string;
};

type AvancarSlideParam = Omit<AvancarSlideMessage, 'sessionId'>;

const secaoRoteiroEmApresentacao = ref<string | undefined>();

export function useHandleApresentacao(
  roteiro?: Roteiro | null,
  codRoteiroPresidente?: number
): {
  topicoApresentacao: ComputedRef<string>;
  topicoAvancarSlide: ComputedRef<string>;
  isApresentando: ComputedRef<boolean>;
  secaoRoteiroEmApresentacao: typeof secaoRoteiroEmApresentacao;
  enviarApresentandoMessage: (conteudoSlide: SecaoRoteiro) => void;
  handleMensagemApresentacao: (message: ApresentacaoMessage) => void;
  setProposicaoEmApresentacao: (uuidSecaoRoteiro: string) => void;
  enviarMensagemAvancarSlide: (param: AvancarSlideParam) => void;
  $resetCamposApresentacao: () => void;
} {
  const topicoApresentacao = computed(
    () =>
      `roteiroPresidente/${codRoteiroPresidente ?? roteiro?.codRoteiroPresidente}/apresentacao`
  );

  const topicoAvancarSlide = computed(
    () =>
      `roteiroPresidente/${codRoteiroPresidente ?? roteiro?.codRoteiroPresidente}/apresentacao/avancar`
  );

  const isApresentando = computed(
    () =>
      secaoRoteiroEmApresentacao.value !== undefined &&
      secaoRoteiroEmApresentacao.value.length > 0
  );

  const enviarApresentandoMessage = (conteudoSlide: SecaoRoteiro): void => {
    if (roteiro?.codRoteiroPresidente) {
      WebSocketService.sendMessage(topicoApresentacao.value, {
        uuidSecaoRoteiro: conteudoSlide.uuid,
      });
    }
  };

  const handleMensagemApresentacao = (message: ApresentacaoMessage): void => {
    secaoRoteiroEmApresentacao.value = message.uuidSecaoRoteiro;
  };

  const setProposicaoEmApresentacao = (uuidSecaoRoteiro: string): void => {
    secaoRoteiroEmApresentacao.value = uuidSecaoRoteiro;
  };

  const enviarMensagemAvancarSlide = (param: AvancarSlideParam): void => {
    if (param.uuidSecaoRoteiro) {
      WebSocketService.sendMessage(topicoAvancarSlide.value, param);
    }
  };

  const $resetCamposApresentacao = (): void => {
    secaoRoteiroEmApresentacao.value = undefined;
  };

  return {
    topicoApresentacao,
    topicoAvancarSlide,
    isApresentando,
    secaoRoteiroEmApresentacao,
    enviarApresentandoMessage,
    handleMensagemApresentacao,
    setProposicaoEmApresentacao,
    enviarMensagemAvancarSlide,
    $resetCamposApresentacao,
  };
}
