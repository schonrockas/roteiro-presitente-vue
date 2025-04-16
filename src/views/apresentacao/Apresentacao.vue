<script setup lang="ts">
import Roteiro from '@/views/roteiro/domain/roteiro';
import axios, {tratarErroPadrao} from '@/plugins/axios';
import {useCustomToast} from '@/utils/messageToast';
import {onMounted, onUnmounted, ref} from 'vue';
import {useRoteiroEdicaoWs} from '@/composables/useRoteiroEdicaoWs';
import {useSecaoAvulsaWs} from '@/composables/useSecaoAvulsaWs';
import {useOrdemDiaWs} from '@/composables/useOrdemDiaWs';
import {useSecaoAvulsaOrdemDiaWs} from '@/composables/useSecaoAvulsaOrdemDiaWs';
import {useProcedimentalWs} from '@/composables/useProcedimentalWs';
import WebSocketService from '@/services/WebsocketService';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {useFullscreen} from '@vueuse/core';
import Slide from '@/components/Slide.vue';
import {FontAwesomeIcon} from '@fortawesome/vue-fontawesome';
import {
  AckMessage,
  ApresentacaoMessage,
  AvancarSlideMessage,
  ProximoSlideMessage,
  useHandleApresentacao,
} from '@/composables/useHandleApresentacao';
import {useOradorWs} from '@/composables/useOradorWs';
import {useAtualizarOradoresWs} from '@/composables/useAtualizarOradoresWs';
import {
  MensagemVisibilidade,
  useVisibilidade,
} from '@/composables/useVisibilidadeWs';
import {SecaoRoteiro} from '@/core/secaoRoteiro';

export interface RoteiroProps {
  codRoteiroPresidente: string;
  numberSlide?: number;
}

const props = defineProps<RoteiroProps>();

const slideRef = ref<HTMLElement | null>(null);
const {isFullscreen, toggle} = useFullscreen(slideRef);

const sessionId = ref('');
const currentSlide = ref(0);

const store = useRoteiroStore();
const slides = ref<SecaoRoteiro[]>([]);

const msg = useCustomToast();

const {topicoRoteiroCampo} = useRoteiroEdicaoWs(
  store.roteiroEmEdicao,
  sessionId
);

const {topicoSecaoAvulsa, topicoSecaoAvulsaExcluir} = useSecaoAvulsaWs(
  store.roteiroEmEdicao,
  sessionId
);

const {topicoOrdemDia} = useOrdemDiaWs(store.roteiroEmEdicao, sessionId);

const {
  topicoSecaoAvulsaOrdemDia,
  topicoExclusaoSecaoAvulsaOrdemDia,
  handleMensagemOrdemDiaSecaoAvulsa,
  handleExcluirSecaoOrdemDia,
} = useSecaoAvulsaOrdemDiaWs(store.roteiroEmEdicao, sessionId);

const {topicoProcedimental} = useProcedimentalWs(
  store.roteiroEmEdicao,
  sessionId
);

const {
  topicoApresentacao,
  topicoAvancarSlide,
  topicoProximoSlide,
  topicoAck,
  topicoAtualizarSlides,
  enviarApresentandoMessage,
  enviarMensagemProximoSlide,
  enviarMensagemAck,
} = useHandleApresentacao(store.roteiroEmEdicao);

const {topicoOrador, handleMessagemOrador} = useOradorWs(
  store.roteiroEmEdicao,
  sessionId
);

const {topicoVisibilidade} = useVisibilidade(store.roteiroEmEdicao);

const {topicoAtualizarOradores, handleMessagemAtualizarOradores} =
  useAtualizarOradoresWs(store.roteiroEmEdicao, sessionId);

/**
 *
 * @param message
 */

const obterRoteiroParaApresentacao = async (): Promise<void> => {
  try {
    const {data} = await axios.get(
      `/v1/public/apresentacao/roteiro/${props.codRoteiroPresidente}`
    );
    store.atualizarRoteiro(
      new Roteiro(props.codRoteiroPresidente, null, null, null, data)
    );
    slides.value = store.roteiroEmEdicao.obterSecoesRoteiro();
  } catch (error) {
    msg.showError(tratarErroPadrao(error));
  }
};

const slideContent = ref<HTMLElement | null>(null);

const nextSlide = (): void => {
  if (currentSlide.value < slides.value.length - 1) {
    currentSlide.value++;
  } else {
    currentSlide.value = 0;
  }
  enviarApresentandoMessage(
    slides.value[currentSlide.value],
    currentSlide.value,
    slides.value.length
  );
  enviarMensagemProximoSlide(currentSlide.value);
  if (slideContent.value) {
    slideContent.value.scrollTo(0, 0);
  }
};

const prevSlide = (): void => {
  if (currentSlide.value > 0) {
    currentSlide.value--;
  } else {
    currentSlide.value = slides.value.length - 1;
  }
  enviarApresentandoMessage(
    slides.value[currentSlide.value],
    currentSlide.value,
    slides.value.length
  );
  enviarMensagemProximoSlide(currentSlide.value);
  if (slideContent.value) {
    slideContent.value.scrollTo(0, 0);
  }
};

const handleKeyDown = (event: KeyboardEvent): void => {
  if (event.key === 'ArrowLeft') {
    prevSlide();
  } else if (event.key === 'ArrowRight') {
    nextSlide();
  }
};

const handleVisibilidadeApresentacao = (
  mensagem: MensagemVisibilidade
): void => {
  if (mensagem.sessionId === sessionId.value) return;

  store.roteiroEmEdicao.setVisibilidadeComponente(
    mensagem.idCampo,
    mensagem.isVisivel
  );

  if (mensagem.isVisivel) {
    slides.value = store.roteiroEmEdicao.obterSecoesRoteiro();
    const index = slides.value.findIndex(
      (slide) => slide.uuid === mensagem.idCampo
    );
    if (index !== -1 && index <= currentSlide.value) {
      currentSlide.value++;
    }
    enviarApresentandoMessage(
      slides.value[currentSlide.value],
      currentSlide.value,
      slides.value.length
    );
    return;
  }

  for (let i = 0; i < slides.value.length; i++) {
    if (
      slides.value[i].uuid.includes(mensagem.idCampo) &&
      !mensagem.isVisivel
    ) {
      slides.value.splice(i, 1);
      if (i < currentSlide.value) {
        currentSlide.value--;
      }
      i--;

      enviarApresentandoMessage(
        slides.value[currentSlide.value],
        currentSlide.value,
        slides.value.length
      );
    }
  }
};

const handleAvancarParaSlide = (mensagem: AvancarSlideMessage): void => {
  if (mensagem.sessionId === sessionId.value) return;

  slides.value.forEach((slide, index) => {
    if (slide.uuid === mensagem.uuidSecaoRoteiro) {
      currentSlide.value = index;
      enviarApresentandoMessage(
        slides.value[currentSlide.value],
        currentSlide.value,
        slides.value.length
      );
      if (slideContent.value) {
        slideContent.value.scrollTo(0, 0);
      }
      return;
    }
  });
};

const handleAtualizacaoCampo = (mensagem): void => {
  if (mensagem.sessionId === sessionId.value) return;

  slides.value.forEach((slide) => {
    if (
      slide.uuid === mensagem.uuidSecaoRoteiro ||
      slide.uuid === mensagem.uuid
    ) {
      slide.valor = mensagem.valor;
      return;
    }
  });
};

const toSlide = (uuid: string): void => {
  slides.value.forEach((slide, index) => {
    if (slide.uuid === uuid) {
      currentSlide.value = index;
      enviarApresentandoMessage(
        slides.value[currentSlide.value],
        currentSlide.value,
        slides.value.length
      );
      return;
    }
  });
};

const handleAtualizacaoSecaoAvulsa = (mensagem): void => {
  if (mensagem.sessionId === sessionId.value) return;

  var secaoExistente = slides.value.filter(
    (secao) => secao.uuid === mensagem.uuidSecaoRoteiro
  );

  if (secaoExistente.length > 0) {
    secaoExistente[0].valor = mensagem.valor;
  } else {
    store.roteiroEmEdicao.atualizarSecaoAvulsa(
      {
        uuid: mensagem.uuid,
        titulo: mensagem.titulo,
        valor: mensagem.valor,
        isVisivel: true,
      },
      mensagem.tipoSecaoAvulsa
    );
    const slideAtual = slides.value[currentSlide.value];
    slides.value = store.roteiroEmEdicao.obterSecoesRoteiro();
    toSlide(slideAtual.uuid);
  }
};

const handleAtualizacaoSecaoAvulsaOrdemDia = (mensagem): void => {
  const slideAtual = slides.value[currentSlide.value];
  handleMensagemOrdemDiaSecaoAvulsa(mensagem);
  slides.value = store.roteiroEmEdicao.obterSecoesRoteiro();
  toSlide(slideAtual.uuid);
};

const handleExclusaoSecaoAvulsa = (mensagem): void => {
  if (mensagem.sessionId === sessionId.value) return;

  let indiceExcluido = Number.MIN_VALUE;

  slides.value.forEach((secao, index) => {
    if (secao.uuid === mensagem.uuid) {
      slides.value.splice(index, 1);
      indiceExcluido = index;
      return;
    }
  });

  if (
    mensagem.indexProposicao !== null &&
    mensagem.indexProposicao !== undefined
  ) {
    handleExcluirSecaoOrdemDia(mensagem);
  } else {
    store.roteiroEmEdicao.removerSecaoAvulsa(
      mensagem.indexSecao,
      mensagem.tipoSecaoAvulsa
    );
  }

  if (indiceExcluido < currentSlide.value) {
    currentSlide.value--;
  }

  enviarApresentandoMessage(
    slides.value[currentSlide.value],
    currentSlide.value,
    slides.value.length
  );
};

const handleMensagemProximoSlide = (mensagem: ProximoSlideMessage): void => {
  if (mensagem.sessionId === sessionId.value) return;

  currentSlide.value = mensagem.indiceSlide;
  enviarApresentandoMessage(
    slides.value[currentSlide.value],
    currentSlide.value,
    slides.value.length
  );
};

const handleMensagemAck = (mensagem: AckMessage): void => {
  if (mensagem.sessionId === sessionId.value) return;

  enviarApresentandoMessage(
    slides.value[currentSlide.value],
    currentSlide.value,
    slides.value.length
  );
  enviarMensagemProximoSlide(currentSlide.value);
};

const pararApresentacao = (): void => {
  enviarApresentandoMessage(
    {
      uuid: '',
      titulo: '',
      valor: '',
      isVisivel: true,
    },
    0,
    0
  );
};

const handleMensagemPararApresentacao = (
  mensagem: ApresentacaoMessage
): void => {
  if (mensagem.sessionId === sessionId.value) return;

  if (mensagem.uuidSecaoRoteiro === '') {
    enviarApresentandoMessage(
      slides.value[currentSlide.value],
      currentSlide.value,
      slides.value.length
    );
  }
};

const handleRecalcularSlides = async (): Promise<void> => {
  await obterRoteiroParaApresentacao();
  enviarApresentandoMessage(
    slides.value[currentSlide.value],
    currentSlide.value,
    slides.value.length
  );
};

onMounted(async () => {
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('beforeunload', pararApresentacao);
  await obterRoteiroParaApresentacao();
  sessionId.value = await WebSocketService.connect();
  WebSocketService.subscribe(topicoRoteiroCampo.value, handleAtualizacaoCampo);
  WebSocketService.subscribe(topicoOrdemDia.value, handleAtualizacaoCampo);
  WebSocketService.subscribe(
    topicoSecaoAvulsa.value,
    handleAtualizacaoSecaoAvulsa
  );
  WebSocketService.subscribe(
    topicoSecaoAvulsaOrdemDia.value,
    handleAtualizacaoSecaoAvulsaOrdemDia
  );
  WebSocketService.subscribe(
    topicoSecaoAvulsaExcluir.value,
    handleExclusaoSecaoAvulsa
  );
  WebSocketService.subscribe(
    topicoExclusaoSecaoAvulsaOrdemDia.value,
    handleExclusaoSecaoAvulsa
  );
  WebSocketService.subscribe(topicoProcedimental.value, handleAtualizacaoCampo);
  WebSocketService.subscribe(
    topicoApresentacao.value,
    handleMensagemPararApresentacao
  );
  WebSocketService.subscribe(
    topicoVisibilidade.value,
    handleVisibilidadeApresentacao
  );
  WebSocketService.subscribe(topicoAvancarSlide.value, handleAvancarParaSlide);
  WebSocketService.subscribe(
    topicoAtualizarOradores.value,
    handleMessagemAtualizarOradores
  );
  WebSocketService.subscribe(topicoOrador.value, handleMessagemOrador);
  WebSocketService.subscribe(
    topicoProximoSlide.value,
    handleMensagemProximoSlide
  );
  WebSocketService.subscribe(topicoAck.value, handleMensagemAck);
  WebSocketService.subscribe(
    topicoAtualizarSlides.value,
    handleRecalcularSlides
  );

  if (props.numberSlide && props.numberSlide <= slides.value.length) {
    currentSlide.value = props.numberSlide - 1;
    enviarMensagemProximoSlide(currentSlide.value);
  }

  enviarMensagemAck();
  enviarApresentandoMessage(
    slides.value[currentSlide.value],
    currentSlide.value,
    slides.value.length
  );
});

onUnmounted(() => {
  store.$reset();
  WebSocketService.disconnect();
  window.removeEventListener('keydown', handleKeyDown);
  window.removeEventListener('beforeunload', pararApresentacao);
});
</script>

<template>
  <div>
    <div
      v-if="slides && slides.length > 0"
      ref="slideRef"
      class="slideshow-container"
    >
      <div
        ref="slideContent"
        class="slideshow"
      >
        <Slide
          :key="currentSlide"
          :slide="slides[currentSlide]"
        />
      </div>

      <div
        class="page-indicator"
        :class="{fullscreen: isFullscreen}"
      >
        {{ currentSlide + 1 }} / {{ slides.length }}
      </div>

      <div class="nav-buttons">
        <button
          class="nav-button prev"
          :class="{fullscreen: isFullscreen}"
          @click="prevSlide"
        >
          <FontAwesomeIcon icon="fa-arrow-left" />
        </button>
        <button
          class="nav-button next"
          :class="{fullscreen: isFullscreen}"
          @click="nextSlide"
        >
          <FontAwesomeIcon icon="fa-arrow-right" />
        </button>
      </div>

      <button
        class="fullscreen-button"
        :class="{fullscreen: isFullscreen}"
        @click="toggle"
      >
        <FontAwesomeIcon :icon="isFullscreen ? 'fa-compress' : 'fa-expand'" />
      </button>
    </div>
    <div v-else>
      <p>Carregando slides...</p>
    </div>
  </div>
</template>

<style scoped>
.slideshow-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  position: relative;
  margin-top: 20px;
}

.slideshow {
  width: 90%;
  height: 80%;
  margin: 0 40px;
  border: 1px solid #ccc;
  padding: 20px;
  background-color: #fff;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  overflow-y: auto;
}

.nav-buttons {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.nav-button {
  background: none;
  border: none;
  font-size: 2em;
  cursor: pointer;
  user-select: none;
  margin: 0 10px;
}

.page-indicator {
  margin-top: 10px;
  font-size: 1.2em;
}

.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: opacity 0.5s;
}

.slide-fade-enter,
.slide-fade-leave-to {
  opacity: 0;
}

.fullscreen-button {
  position: absolute;
  bottom: 20px;
  right: 20px;
  background: none;
  border: none;
  font-size: 1.5em;
  cursor: pointer;
  user-select: none;
}

.nav-button,
.fullscreen-button,
.page-indicator {
  color: black; /* Cor padrão */
  transition: color 0.3s ease-in-out;
}

/* Quando estiver em fullscreen, todos os botões e o indicador de página ficam brancos */
.nav-button.fullscreen,
.fullscreen-button.fullscreen,
.page-indicator.fullscreen {
  color: white;
}

/* Especificamente para os botões prev e next */
.nav-button.prev,
.nav-button.next {
  color: black; /* Cor padrão */
}

.nav-button.prev.fullscreen,
.nav-button.next.fullscreen {
  color: white; /* Cor quando estiver em fullscreen */
}

@media (max-width: 768px) {
  .slideshow-container {
    margin-top: 10px;
  }

  .slideshow {
    width: 100%;
    height: 80%;
    margin: 0 20px;
    padding: 10px;
  }

  .nav-button {
    font-size: 1.5em;
  }

  .fullscreen-button {
    font-size: 1.2em;
  }

  .page-indicator {
    font-size: 1em;
  }
}
</style>
