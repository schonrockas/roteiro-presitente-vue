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
import { useOradorWs } from '@/composables/useOradorWs';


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

const {handleMessagemOrador} = useOradorWs(store.roteiroEmEdicao, sessionId);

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
                  handleMensagemProcedimental, handleMensagemApresentacao, 
                  handleMessagemOrador);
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
    <div class="slideshow-container" v-if="slides && slides.length > 0" >
      <div class="slideshow" ref="slideRef">
        <!-- <transition name="slide-fade" mode="out-in"> -->
          <Slide :key="currentSlide" 
                :titulo="slides[currentSlide].titulo" 
                :titulo-sessao="slides[currentSlide].tituloSessao"
                :titulo-subsessao="slides[currentSlide].tituloSubsessao"
                :nome-proposicao="slides[currentSlide].nomeProposicao"
                :ementa="slides[currentSlide].ementa"
                :label-campo-ordem-dia="slides[currentSlide].labelCampoOrdemDia"
                :conteudo="store.roteiroEmEdicao.obterConteudoSlide(slides[currentSlide])" />
        <!-- </transition> -->
      </div>

      <div class="page-indicator">
        {{ currentSlide + 1 }} / {{ slides.length }}
      </div>

      <div class="nav-buttons">
        <button class="nav-button prev" @click="prevSlide">
          <FontAwesomeIcon icon="fa-arrow-left" />
        </button>
        <button class="nav-button next" @click="nextSlide">
          <FontAwesomeIcon icon="fa-arrow-right" />
        </button>
      </div>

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
  flex-direction: column;
  align-items: center;
  justify-content: center;
  align-items: center;
  height: 100vh;
  position: relative;
}

.slideshow {
  width: 1000px;
  min-height: 500px;
  height: auto;
  margin: 0 40px;
  border: 1px solid #ccc;
  padding: 20px;
  background-color: #fff;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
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

.slide-fade-enter-active, .slide-fade-leave-active {
  transition: opacity 0.5s;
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