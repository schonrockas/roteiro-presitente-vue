<script setup lang="ts">
import 'animate.css';
import {useScrollToElement} from '@/composables/useScrollToElement';
import {useScrollingStore} from '@/stores/useScrollingStore';
import {nextTick} from 'vue';

const {scrollToElement} = useScrollToElement();

export interface LinkMenuLateralProps {
  titulo?: string;
  placeholder?: string;
  ancora: string;
  isApresentando?: boolean;
}

const props = withDefaults(defineProps<LinkMenuLateralProps>(), {
  placeholder: `Abrir Link`,
  isApresentando: false,
  titulo: '',
});

const emit = defineEmits(['keyup', 'blur', 'click']);

const {setScrolledElement, $reset} = useScrollingStore();

const handleClick = async (): Promise<void> => {
  $reset();
  setScrolledElement(props.ancora);
  await nextTick();
  scrollToElement(props.ancora);
  emit('click');
};
</script>

<template>
  <div class="link-container">
    <a
      :class="['btn btn-link', props.isApresentando ? 'apresentando' : '']"
      :menu-id="props.ancora"
      @click.prevent="handleClick"
    >
      {{ props.titulo || props.placeholder }}
    </a>
    <i class="fas fa-pencil-alt editing pencil-icon d-none" />
  </div>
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

.link-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pencil-icon {
  margin-left: auto;
  color: #d3d3d3;
}
</style>
