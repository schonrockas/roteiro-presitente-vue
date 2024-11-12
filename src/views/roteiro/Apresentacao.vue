<script setup lang="ts">
import Roteiro from '@/models/roteiro';
import axios from '@/plugins/axios';
import {useCustomToast} from '@/utils/messageToast';
import {onBeforeMount, onMounted, onUnmounted, ref} from 'vue';
import {useRoteiroEdicaoWs} from '@/composables/useRoteiroEdicaoWs';
import {useSecaoAvulsaWs} from '@/composables/useSecaoAvulsaWs';
import {useOrdemDiaWs} from '@/composables/useOrdemDiaWs';
import {useSecaoAvulsaOrdemDiaWs} from '@/composables/useSecaoAvulsaOrdemDiaWs';
import {useProcedimentalWs} from '@/composables/useProcedimentalWs';
import WebSocketService from '@/services/websocketService';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {useFullscreen} from '@vueuse/core';
import Slide from '@/components/Slide.vue';
import {FontAwesomeIcon} from '@fortawesome/vue-fontawesome';
import {AvancarSlideMessage, useHandleApresentacao} from '@/composables/useHandleApresentacao';
import {useOradorWs} from '@/composables/useOradorWs';
import {useAtualizarOradoresWs} from '@/composables/useAtualizarOradoresWs';
import {RoteiroSlide, slideFactory} from '@/models/slideFactory';
import {MensagemVisibilidade, useVisibilidade} from '@/composables/useVisibilidadeWs';


export interface RoteiroProps {
  codRoteiroPresidente: number,
  numberSlide?: number
}

const props = defineProps<RoteiroProps>();

const slideRef = ref<HTMLElement | null>(null);
const { isFullscreen, toggle } = useFullscreen(slideRef);

const sessionId = ref('');
const currentSlide = ref(0);

if(props.numberSlide){
  currentSlide.value = props.numberSlide - 1;
}

const store = useRoteiroStore();
const slides = ref<RoteiroSlide[]>([]);

const msg = useCustomToast();

const {topicoRoteiroCampo, handleMensagemRoteiro} = useRoteiroEdicaoWs(store.roteiroEmEdicao, sessionId);

const {topicoSecaoAvulsa, handleMensagemSecaoAvulsa} = useSecaoAvulsaWs(store.roteiroEmEdicao, sessionId);

const {topicoOrdemDia, handleMensagemOrdemDia} = useOrdemDiaWs(store.roteiroEmEdicao, sessionId);

const {topicoSecaoAvulsaOrdemDia, handleMensagemOrdemDiaSecaoAvulsa} = useSecaoAvulsaOrdemDiaWs(store.roteiroEmEdicao, sessionId);

const {topicoProcedimental, handleMensagemProcedimental} = useProcedimentalWs(store.roteiroEmEdicao, sessionId);

const {topicoApresentacao, topicoAvancarSlide, handleMensagemApresentacao, enviarApresentandoMessage} = useHandleApresentacao(store.roteiroEmEdicao);

const {topicoOrador, handleMessagemOrador} = useOradorWs(store.roteiroEmEdicao, sessionId);

const {topicoAtualizarOradores} = useAtualizarOradoresWs(props.codRoteiroPresidente ?? 0, sessionId);

const {topicoVisibilidade} = useVisibilidade(store.roteiroEmEdicao);

const handleMessagemAtualizarOradores = async () => {
  try {
    alert('');
    console.log('atualizando oradores');
    obterRoteiroParaEdicao();
  } catch (error){
    msg.showError("Erro interno ao tentar obter o roteiro");
  }
}

const obterRoteiroParaEdicao = async () => {
  try {
    const {data} = await axios.get<Roteiro>(`/v1/roteiros/${props.codRoteiroPresidente}`);
    Object.assign(store.roteiroEmEdicao, data);
    slides.value = slideFactory.buildSlides(store.roteiroEmEdicao);
  } catch (error){
    msg.showError("Erro interno ao tentar obter o roteiro");
  }
}

const nextSlide = () => {
    if (currentSlide.value < slides.value.length - 1) {
        currentSlide.value++;
    } else {
        currentSlide.value = 0;
    }
    enviarApresentandoMessage(slides.value[currentSlide.value]);
};

const prevSlide = () => {
    if (currentSlide.value > 0) {
        currentSlide.value--;
    } else {
        currentSlide.value = slides.value.length - 1;
    }
    enviarApresentandoMessage(slides.value[currentSlide.value]);
};


const handleKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'ArrowLeft') {
    prevSlide();
  } else if (event.key === 'ArrowRight') {
    nextSlide();
  }
};

const handleVisibilidadeApresentacao = (mensagem: MensagemVisibilidade) => {

  if(mensagem.sessionId === sessionId.value) return;

  store.roteiroEmEdicao.setVisibilidadeComponente(mensagem.idCampo, mensagem.isVisivel);

  if(mensagem.isVisivel){
    slides.value = slideFactory.buildSlides(store.roteiroEmEdicao);
    enviarApresentandoMessage(slides.value[currentSlide.value]);
    return;
  }

  const [id, ...label] = mensagem.idCampo.split(":");
  const nomeCampo = label.join(':');
  slides.value.forEach((slide, index) => {
    if((slide.conteudo == mensagem.idCampo
        || slide.uuidSecaoAvulsa == mensagem.idCampo
        || (slide.proposicaoSlide?.campoOrdemDia == nomeCampo &&slide.proposicaoSlide?.codProposicao == parseInt(id))
        || (slide.procedimentalSlide?.uuidRoteiroProcedimental == id && (!nomeCampo || slide.procedimentalSlide?.campoProcedimental == nomeCampo)))
      && !mensagem.isVisivel) {
      slides.value.splice(index, 1);
      enviarApresentandoMessage(slides.value[currentSlide.value]);
    }
  });

}

const handleAvancarParaSlide = (mensagem : AvancarSlideMessage) => {
  if(mensagem.sessionId === sessionId.value) return;

  slides.value.forEach((slide, index) => {
    if(slide.uuidSecaoAvulsa === mensagem.codSecaoAvulsa){
      currentSlide.value = index;
      enviarApresentandoMessage(slides.value[currentSlide.value]);
      return;
    }

    if(slide.procedimentalSlide) {
      if (slide.procedimentalSlide?.uuidRoteiroProcedimental === mensagem.codProcedimental
        && slide.procedimentalSlide?.campoProcedimental === mensagem.campo) {
        currentSlide.value = index;
        enviarApresentandoMessage(slides.value[currentSlide.value]);
        return;
      }
    }

    if(slide.proposicaoSlide?.codProposicao === mensagem.codProposicao
        && slide.proposicaoSlide?.campoOrdemDia === mensagem.campo){
      currentSlide.value = index;
      enviarApresentandoMessage(slides.value[currentSlide.value]);
      return;
    }

    if(slide.conteudo === mensagem.campo){
      currentSlide.value = index;
      enviarApresentandoMessage(slides.value[currentSlide.value]);
      return;
    }


  });
}

onMounted(async () => {
  window.addEventListener('keydown', handleKeyDown);
  await obterRoteiroParaEdicao();
  sessionId.value = await WebSocketService.connect();
  WebSocketService.subscribe(topicoRoteiroCampo.value, handleMensagemRoteiro);
  WebSocketService.subscribe(topicoOrdemDia.value, handleMensagemOrdemDia);
  WebSocketService.subscribe(topicoSecaoAvulsa.value, handleMensagemSecaoAvulsa);
  WebSocketService.subscribe(topicoSecaoAvulsaOrdemDia.value, handleMensagemOrdemDiaSecaoAvulsa);
  WebSocketService.subscribe(topicoProcedimental.value, handleMensagemProcedimental);
  WebSocketService.subscribe(topicoApresentacao.value, handleMensagemApresentacao);
  WebSocketService.subscribe(topicoOrador.value, handleMessagemOrador);
  WebSocketService.subscribe(topicoVisibilidade.value, handleVisibilidadeApresentacao);
  WebSocketService.subscribe(topicoAvancarSlide.value, handleAvancarParaSlide);
  WebSocketService.subscribe(topicoOrador.value, handleAvancarParaSlide);
  WebSocketService.subscribe(topicoAtualizarOradores.value, handleMessagemAtualizarOradores);
  enviarApresentandoMessage(slides.value[currentSlide.value]);
});

onBeforeMount(() => {
  enviarApresentandoMessage({});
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
      <div class="slideshow" >
        <!-- //preciso imprimir a variavel currentSlide aqui -->
        
        <Slide :key="currentSlide" 
               :slide="slides[currentSlide]"
               :conteudo="store.roteiroEmEdicao.obterConteudoSlide(slides[currentSlide])"/>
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