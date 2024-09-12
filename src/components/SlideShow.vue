<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import Slide from '@/components/Slide.vue';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { useFullscreen } from '@vueuse/core'

const slide = ref<HTMLElement | null>(null);
const { isFullscreen, enter, exit, toggle } = useFullscreen(slide);

const props = defineProps<{
    slides: { titulo: string; subtitulo?: string; conteudo: string }[]
}>();

const currentSlide = ref(0);

const nextSlide = () => {
    if (currentSlide.value < props.slides.length - 1) {
        currentSlide.value++;
    } else {
        currentSlide.value = 0;
    }
};

const prevSlide = () => {
    if (currentSlide.value > 0) {
        currentSlide.value--;
    } else {
        currentSlide.value = props.slides.length - 1;
    }
};


const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().then(() => {
      isFullscreen.value = true;
    }).catch(err => {
      console.error('Erro ao entrar em tela cheia:', err);
    });
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen().then(() => {
        isFullscreen.value = false;
      });
    }
    }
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
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown);
});

</script>

<template>
  <div class="slideshow-container" v-if="props.slides && props.slides.length > 0">
    <div class="slideshow">
      <transition name="slide-fade" mode="out-in">
        <Slide :key="currentSlide" :titulo="props.slides[currentSlide].titulo" 
               :subtitulo="props.slides[currentSlide].subtitulo"
               :conteudo="props.slides[currentSlide].conteudo" />
      </transition>
    </div>
    
    <div class="page-indicator">
      {{ currentSlide + 1 }} / {{ props.slides.length }}
    </div>

    <div class="nav-buttons">
      <button class="nav-button prev" @click="prevSlide">
        <FontAwesomeIcon icon="fa-arrow-left" />
      </button>
      <button class="nav-button next" @click="nextSlide">
        <FontAwesomeIcon icon="fa-arrow-right" />
      </button>
    </div>
    <button class="fullscreen-button" @click="toggleFullscreen">
      <FontAwesomeIcon :icon="isFullscreen ? 'fa-compress' : 'fa-expand'" /> 
    </button>
  </div>
  <div v-else>
    <p>Carregando slides...</p>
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