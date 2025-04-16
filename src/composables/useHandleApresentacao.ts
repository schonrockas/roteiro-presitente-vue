import {computed, ComputedRef, Ref, ref} from 'vue';
import WebSocketService from '@/services/WebsocketService';
import Roteiro from '@/views/roteiro/domain/roteiro';
import {SecaoRoteiro} from '@/core/secaoRoteiro';

export type ApresentacaoMessage = {
  sessionId: string;
  uuidSecaoRoteiro: string;
  slideAtual: number;
  totalSlides: number;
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

export type SlidesEmApresentacao = {
  slideAtual: number;
  totalSlides: number;
};

const slidesEmApresentacao = ref<SlidesEmApresentacao>();

export type AckMessage = {
  sessionId: string;
};

export type AtualizarSlidesMessage = {
  sessionId: string;
  slides: string;
};

export type EnviarApresentandoMessageType = (
  conteudoSlide: SecaoRoteiro,
  slideAtual: number,
  totalSlides: number
) => void;
export type HandleMensagemApresentacaoType = (
  message: ApresentacaoMessage
) => void;
export type SetProposicaoEmApresentacaoType = (
  uuidSecaoRoteiro: string
) => void;
export type EnviarMensagemAvancarSlideType = (param: AvancarSlideParam) => void;
export type ResetCamposApresentacaoType = () => void;
export type EnviarMensagemProximoSlideType = (indiceSlide: number) => void;
export type EnviarMensagemAckType = () => void;
export type EnviarMensagemAtualizarSlidesType = () => void;

export function useHandleApresentacao(
  roteiro?: Roteiro | null,
  codRoteiroPresidente?: string
): {
  topicoApresentacao: ComputedRef<string>;
  topicoAvancarSlide: ComputedRef<string>;
  topicoProximoSlide: ComputedRef<string>;
  topicoAck: ComputedRef<string>;
  topicoAtualizarSlides: ComputedRef<string>;
  isApresentando: ComputedRef<boolean>;
  secaoRoteiroEmApresentacao: typeof secaoRoteiroEmApresentacao;
  enviarApresentandoMessage: EnviarApresentandoMessageType;
  handleMensagemApresentacao: HandleMensagemApresentacaoType;
  setProposicaoEmApresentacao: SetProposicaoEmApresentacaoType;
  enviarMensagemAvancarSlide: EnviarMensagemAvancarSlideType;
  $resetCamposApresentacao: ResetCamposApresentacaoType;
  enviarMensagemProximoSlide: EnviarMensagemProximoSlideType;
  enviarMensagemAck: EnviarMensagemAckType;
  enviarMensagemAtualizarSlides: EnviarMensagemAtualizarSlidesType;
  slidesEmApresentacao: Ref<SlidesEmApresentacao> | undefined;
  proximoSlide: () => void;
  voltarSlide: () => void;
} {
  const topicoApresentacao = computed(
    () =>
      `roteiroPresidente/${codRoteiroPresidente ?? roteiro?.codRoteiroPresidente}/apresentacao`
  );

  const enviarApresentandoMessage = (
    conteudoSlide: SecaoRoteiro,
    slideAtual: number,
    totalSlides: number
  ): void => {
    if (roteiro?.codRoteiroPresidente) {
      WebSocketService.sendMessage(topicoApresentacao.value, {
        uuidSecaoRoteiro: conteudoSlide.uuid,
        slideAtual: slideAtual,
        totalSlides: totalSlides,
      });
    }
  };

  const handleMensagemApresentacao = (message: ApresentacaoMessage): void => {
    secaoRoteiroEmApresentacao.value = message.uuidSecaoRoteiro;
    slidesEmApresentacao.value = {
      slideAtual: message.slideAtual,
      totalSlides: message.totalSlides,
    };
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

  const proximoSlide = (): void => {
    if (slidesEmApresentacao.value) {
      const {slideAtual, totalSlides} = slidesEmApresentacao.value;
      if (slideAtual + 1 >= totalSlides) {
        enviarMensagemProximoSlide(0);
      } else {
        enviarMensagemProximoSlide(slideAtual + 1);
      }
    }
  };

  const voltarSlide = (): void => {
    if (slidesEmApresentacao.value) {
      const {slideAtual, totalSlides} = slidesEmApresentacao.value;
      if (slideAtual - 1 < 0) {
        enviarMensagemProximoSlide(totalSlides - 1);
      } else {
        enviarMensagemProximoSlide(slideAtual - 1);
      }
    }
  };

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
    return `roteiroPresidente/${codRoteiroPresidente ?? roteiro?.codRoteiroPresidente}/apresentacao/atualizar`;
  });

  const enviarMensagemAtualizarSlides = (): void => {
    if (roteiro?.codRoteiroPresidente) {
      WebSocketService.sendMessage(topicoAtualizarSlides.value, {});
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
    enviarMensagemAck,
    enviarMensagemAtualizarSlides,
    slidesEmApresentacao,
    proximoSlide,
    voltarSlide,
  };
}
