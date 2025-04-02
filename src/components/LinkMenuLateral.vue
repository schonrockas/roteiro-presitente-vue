<script setup lang="ts">
import 'animate.css';
import {useScrollToElement} from '@/composables/useScrollToElement';
import {useScrollingStore} from '@/stores/useScrollingStore';
import {nextTick, ref} from 'vue';

const {scrollToElement, removerAllHighlightAnimation} = useScrollToElement();

export interface LinkMenuLateralProps {
  titulo?: string;
  placeholder?: string;
  ancora: string;
  isApresentando?: boolean;
  disabled?: boolean;
}

const props = withDefaults(defineProps<LinkMenuLateralProps>(), {
  placeholder: `Abrir Link`,
  isApresentando: false,
  titulo: '',
  disabled: false,
});

const emit = defineEmits(['keyup', 'blur', 'click']);

const {setScrolledElement, $reset} = useScrollingStore();

const handleClick = async (): Promise<void> => {
  removerAllHighlightAnimation();
  if (props.disabled) return;
  $reset();
  setScrolledElement(props.ancora);
  await nextTick();
  scrollToElement(props.ancora);
  emit('click');
};

const linkElementRef = ref<HTMLElement | null>(null);

defineExpose({
  click: () => {
    linkElementRef.value?.click();
  },
});
</script>

<template>
  <a
    ref="linkElementRef"
    :class="[
      'btn btn-link',
      props.isApresentando ? 'apresentando' : '',
      disabled ? 'disabled' : '',
    ]"
    :menu-id="props.ancora"
    @click.prevent="handleClick"
  >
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

.link-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.disabled {
  pointer-events: none;
  opacity: 0.6;
  cursor: not-allowed;
  color: #aaa;
  text-decoration: line-through;
}
</style>
