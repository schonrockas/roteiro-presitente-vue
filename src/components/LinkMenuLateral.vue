<script setup lang="ts">
import 'animate.css';
import { useRoteiroStore } from '@/stores/useRoteiroStore';
import { nextTick } from 'vue';

const store = useRoteiroStore();

const scrollToElement = async (elementId: string | undefined) => {
  if (elementId) {
   
    const parentId = `proposicao-` + elementId.split("-")[1];  
   
  if (parentId) {
    store.alterarVisibilidadeMenuLateral(parentId, true);  
    await nextTick();   
  }
  const element = document.getElementById(elementId);
    if (element) {
      setTimeout(() => {
        element.scrollIntoView({ behavior: 'smooth' });
        element.classList.add('animate__animated', 'animate__shakeY');
      }, 500);
      setTimeout(() => {
        element.classList.remove('animate__animated', 'animate__shakeY');
      }, 6000);
    }
  }
};

export interface LinkMenuLateralProps {
  id: string,
  titulo?: string,
  placeholder?: string,
  ancora?: string,
  isApresentando?: boolean
}

const props = withDefaults(defineProps<LinkMenuLateralProps>(), {
  placeholder: `Abrir Link`,
});

const emit = defineEmits(['keyup', 'blur']);
</script>

<template>
  <a @click.prevent="scrollToElement(props.ancora)" 
     :class="['btn btn-link', props.isApresentando ? 'apresentando' : '']" 
     :id="`${props.id}`">
    {{ props.titulo || props.placeholder }}
  </a>
</template>

<style scoped>
@keyframes shake {

  0%,
  100% {
    transform: translateX(0);
  }

  10%,
  30%,
  50%,
  70%,
  90% {
    transform: translateX(-10px);
  }

  20%,
  40%,
  60%,
  80% {
    transform: translateX(10px);
  }
}

.shake {
  animation: shake 0.5s ease-in-out;
}
</style>
