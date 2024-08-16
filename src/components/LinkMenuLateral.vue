<script setup lang="ts">
import { useRoteiroStore } from '@/stores/useRoteiroStore';
import 'animate.css';

const roteiroStore = useRoteiroStore();

const alternarVisibilidade = (item: string) => {
  roteiroStore.alternarVisibilidade(item);
};

const scrollToElement = (elementId: string | undefined) => {
  if (elementId) {
    const element = document.getElementById(elementId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      element.classList.add('animate__animated', 'animate__shakeY');
      setTimeout(() => {
        element.classList.remove('animate__animated', 'animate__shakeY');
      }, 1000);
    }
  }
};

export interface LinkMenuLateralProps {
  id: string,
  titulo?: string,
  placeholder?: string,
  ancora?: string,
}

const props = withDefaults(defineProps<LinkMenuLateralProps>(), {
  placeholder: `Abrir Link`,
});

const emit = defineEmits(['keyup', 'blur']);
</script>

<template>
  <a @click.prevent="scrollToElement(props.ancora)" class="btn btn-link" :id="`${props.id}`">
    {{ props.titulo || props.placeholder }}
  </a>
</template>

<style scoped>
/* Animação de tremida */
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

/* Classe que aplica a animação */
.shake {
  animation: shake 0.5s ease-in-out;
}
</style>
