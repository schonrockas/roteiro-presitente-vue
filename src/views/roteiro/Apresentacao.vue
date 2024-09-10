<script setup lang="ts">
import Roteiro, { SlideRoteiro } from '@/models/roteiro';
import axios from '@/plugins/axios';
import { useCustomToast } from '@/utils/messageToast';
import { computed, onBeforeMount, onMounted, onUnmounted, ref } from 'vue';
import { useRoteiroEdicaoWs } from '@/composables/useRoteiroEdicaoWs';
import { useSecaoAvulsaWs } from '@/composables/useSecaoAvulsaWs';
import { useOrdemDiaWs } from '@/composables/useOrdemDiaWs';
import { useSecaoAvulsaOrdemDiaWs } from '@/composables/useSecaoAvulsaOrdemDiaWs';
import { useProcedimentalWs } from '@/composables/useProcedimentalWs';
import WebSocketService from '@/services/websocketService';
import { useRoteiroStore } from '@/stores/useRoteiroStore';
import { useFullscreen } from '@vueuse/core';
import Slide from '@/components/Slide.vue';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { useHandleApresentacao } from '@/composables/useHandleApresentacao';


export interface RoteiroProps {
  codRoteiroPresidente: number
}

const props = defineProps<RoteiroProps>();

const slideRef = ref<HTMLElement | null>(null);
const { isFullscreen, toggle } = useFullscreen(slideRef);

const sessionId = ref('');
const currentSlide = ref(0);
const store = useRoteiroStore();
const slides = ref<SlideRoteiro[]>([]);

const msg = useCustomToast();

const {handleMensagemRoteiro} = useRoteiroEdicaoWs(store.roteiroEmEdicao, sessionId);

const {handleMensagemSecaoAvulsa} = useSecaoAvulsaWs(store.roteiroEmEdicao, sessionId);

const {handleMensagemOrdemDia} = useOrdemDiaWs(store.roteiroEmEdicao, sessionId);

const {handleMensagemOrdemDiaSecaoAvulsa} = useSecaoAvulsaOrdemDiaWs(store.roteiroEmEdicao, sessionId);

const {handleMensagemProcedimental} = useProcedimentalWs(store.roteiroEmEdicao, sessionId);

const {handleMensagemApresentacao, enviarApresentandoMessage} = useHandleApresentacao(store.roteiroEmEdicao);

const obterRoteiroParaEdicao = () => {
  axios.get<Roteiro>(`/v1/roteiros/${props.codRoteiroPresidente}`)
    .then(({ data }) => {
      Object.assign(store.roteiroEmEdicao, data);
      slides.value = store.roteiroEmEdicao.obterSlides();
      enviarApresentandoMessage(slides.value[currentSlide.value]?.conteudo);
    })
    .catch((error) => {
      console.log(error);
      msg.showError("Erro interno ao tentar obter o roteiro");
    });
}

const nextSlide = () => {
    if (currentSlide.value < slides.value.length - 1) {
        currentSlide.value++;
    } else {
        currentSlide.value = 0;
    }
    enviarApresentandoMessage(slides.value[currentSlide.value].conteudo);
};

const prevSlide = () => {
    if (currentSlide.value > 0) {
        currentSlide.value--;
    } else {
        currentSlide.value = slides.value.length - 1;
    }
    enviarApresentandoMessage(slides.value[currentSlide.value].conteudo);
};


const handleKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'ArrowLeft') {
    prevSlide();
  } else if (event.key === 'ArrowRight') {
    nextSlide();
  }
};


onMounted(() => {
  window.addEventListener('keydown', handleKeyDown);
  sessionId.value = WebSocketService
        .connect(props.codRoteiroPresidente, 
                  handleMensagemRoteiro,     handleMensagemOrdemDia, 
                  handleMensagemSecaoAvulsa, handleMensagemOrdemDiaSecaoAvulsa, 
                  handleMensagemProcedimental, handleMensagemApresentacao);
  obterRoteiroParaEdicao();
  
  
});

onBeforeMount(() => {
  enviarApresentandoMessage("");
});

onUnmounted(() => {
  store.$reset();
  WebSocketService.disconnect();
  window.removeEventListener('keydown', handleKeyDown);
});

</script>

<template>
  <div>
    <div class="slideshow-container" v-if="slides && slides.length > 0" ref="slideRef">
      <button class="nav-button prev" @click="prevSlide">
        <FontAwesomeIcon icon="fa-arrow-left" />
      </button>
      <div class="slideshow" >
        <transition name="slide-fade" mode="out-in">
          <Slide :key="currentSlide" 
                :titulo="slides[currentSlide].titulo" 
                :subtitulo="slides[currentSlide].subtitulo"
                :conteudo="store.roteiroEmEdicao[slides[currentSlide].conteudo]" />
        </transition>
      </div>
      <button class="nav-button next" @click="nextSlide">
        <FontAwesomeIcon icon="fa-arrow-right" />
      </button>

      <button class="fullscreen-button" @click="toggle">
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
  justify-content: center;
  align-items: center;
  height: 100vh;
  position: relative;
}

.slideshow {
  width: 1200px;
  min-height: 600px;
  height: auto;
  margin: 0 40px;
  border: 1px solid #ccc;
  padding: 20px;
  background-color: #fff;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.nav-button {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  font-size: 2em;
  cursor: pointer;
  user-select: none;
}

.prev {
  left: 10px;
}

.next {
  right: 10px;
}

.slide-fade-enter-active, .slide-fade-leave-active {
  transition: opacity 0.3s;
}

.slide-fade-enter, .slide-fade-leave-to {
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
</style>