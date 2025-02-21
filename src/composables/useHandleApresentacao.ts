import {computed, ComputedRef, ref} from 'vue';
import WebSocketService from '@/services/WebsocketService';
import Roteiro from '@/views/roteiro/domain/roteiro';
import {SecaoRoteiro} from '@/core/secaoRoteiro';
import {zip} from '@/utils/ZipService';

export type ApresentacaoMessage = {
  sessionId: string;
  uuidSecaoRoteiro: string;
};

export type AvancarSlideMessage = {
  sessionId?: string;
  uuidSecaoRoteiro?: string;
};

export type ProximoSlideMessage = {
  sessionId: string;
  indiceSlide: number;
};

type AvancarSlideParam = Omit<AvancarSlideMessage, 'sessionId'>;

const secaoRoteiroEmApresentacao = ref<string | undefined>();

export type AckMessage = {
  sessionId: string;
};

export type AtualizarSlidesMessage = {
  sessionId: string;
  slides: string;
};

export function useHandleApresentacao(
  roteiro?: Roteiro | null,
  codRoteiroPresidente?: number
): {
  topicoApresentacao: ComputedRef<string>;
  topicoAvancarSlide: ComputedRef<string>;
  topicoProximoSlide: ComputedRef<string>;
  topicoAck: ComputedRef<string>;
  topicoAtualizarSlides: ComputedRef<string>;
  isApresentando: ComputedRef<boolean>;
  secaoRoteiroEmApresentacao: typeof secaoRoteiroEmApresentacao;
  enviarApresentandoMessage: (conteudoSlide: SecaoRoteiro) => void;
  handleMensagemApresentacao: (message: ApresentacaoMessage) => void;
  setProposicaoEmApresentacao: (uuidSecaoRoteiro: string) => void;
  enviarMensagemAvancarSlide: (param: AvancarSlideParam) => void;
  $resetCamposApresentacao: () => void;
  enviarMensagemProximoSlide: (indiceSlide: number) => void;
  enviarMensagemAtualizarSlides: (slides: SecaoRoteiro[]) => void;
  enviarMensagemAck: () => void;
} {
  const topicoApresentacao = computed(
    () =>
      `roteiroPresidente/${codRoteiroPresidente ?? roteiro?.codRoteiroPresidente}/apresentacao`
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

  const topicoAvancarSlide = computed(
    () =>
      `roteiroPresidente/${codRoteiroPresidente ?? roteiro?.codRoteiroPresidente}/apresentacao/avancar`
  );

  const enviarMensagemAvancarSlide = (param: AvancarSlideParam): void => {
    if (param.uuidSecaoRoteiro) {
      WebSocketService.sendMessage(topicoAvancarSlide.value, param);
    }
  };

  const topicoProximoSlide = computed(() => {
    return `roteiroPresidente/${codRoteiroPresidente ?? roteiro?.codRoteiroPresidente}/apresentacao/proximo`;
  });

  const enviarMensagemProximoSlide = (indiceSlide: number): void => {
    if (roteiro?.codRoteiroPresidente) {
      WebSocketService.sendMessage(topicoProximoSlide.value, {
        indiceSlide,
      });
    }
  };

  const topicoAck = computed(() => {
    return `roteiroPresidente/${codRoteiroPresidente ?? roteiro?.codRoteiroPresidente}/ack`;
  });

  const enviarMensagemAck = (): void => {
    if (roteiro?.codRoteiroPresidente) {
      WebSocketService.sendMessage(topicoAck.value, {});
    }
  };

  const topicoAtualizarSlides = computed(() => {
    return `roteiroPresidente/${codRoteiroPresidente ?? roteiro?.codRoteiroPresidente}/slides/atualizar`;
  });

  const enviarMensagemAtualizarSlides = (slides: SecaoRoteiro[]): void => {
    if (roteiro?.codRoteiroPresidente) {
      WebSocketService.sendMessage(topicoAtualizarSlides.value, {
        slides: zip(slides),
      });
    }
  };

  const isApresentando = computed(
    () =>
      secaoRoteiroEmApresentacao.value !== undefined &&
      secaoRoteiroEmApresentacao.value.length > 0
  );

  const $resetCamposApresentacao = (): void => {
    secaoRoteiroEmApresentacao.value = undefined;
  };

  return {
    topicoApresentacao,
    topicoAvancarSlide,
    topicoProximoSlide,
    topicoAck,
    topicoAtualizarSlides,
    isApresentando,
    secaoRoteiroEmApresentacao,
    enviarApresentandoMessage,
    handleMensagemApresentacao,
    setProposicaoEmApresentacao,
    enviarMensagemAvancarSlide,
    $resetCamposApresentacao,
    enviarMensagemProximoSlide,
    enviarMensagemAtualizarSlides,
    enviarMensagemAck,
  };
}
