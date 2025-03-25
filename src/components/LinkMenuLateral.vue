<script setup lang="ts">
import 'animate.css';
import {useScrollToElement} from '@/composables/useScrollToElement';
import {useScrollingStore} from '@/stores/useScrollingStore';
import {computed, nextTick, ref} from 'vue';
import {useMenuControlStore} from '@/stores/useMenuControlStore';

const {scrollToElement, removerAllHighlightAnimation} = useScrollToElement();

const menuControlStore = useMenuControlStore();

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

const isEyeDisabled = computed(
  () => !menuControlStore.isVisible(props.ancora.replace('anchor-', ''))
);

const emit = defineEmits(['keyup', 'blur', 'click']);

const {setScrolledElement, $reset} = useScrollingStore();

const handleClick = async (): Promise<void> => {
  removerAllHighlightAnimation();
  if (isEyeDisabled.value && props.disabled) return;
  $reset();
  setScrolledElement(props.ancora);
  await nextTick();
  scrollToElement(props.ancora, true);
  emit('click');
};
const tituloCompleto = computed(() => props.titulo || props.placeholder);

const tituloPrincipal = computed(() => {
  return tituloCompleto.value.includes('(')
    ? tituloCompleto.value.split('(')[0].trim()
    : tituloCompleto.value.trim();
});

const detalheTexto = computed(() => {
  return tituloCompleto.value.includes('(')
    ? tituloCompleto.value.split('(')[1].replace(')', '').trim()
    : '';
});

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
      'menu-link-button',
      props.isApresentando ? 'apresentando' : '',
      isEyeDisabled || disabled ? 'disabled' : '',
    ]"
    :menu-id="props.ancora"
    @click.prevent="handleClick"
  >
    <span class="titulo-link">{{ tituloPrincipal }}</span>
    <span
      v-if="detalheTexto"
      class="detalhe-link"
    >{{ detalheTexto }}</span>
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

.menu-link-button {
  width: 100%;
  padding: 12px 10px;
  border-radius: 8px;
  cursor: pointer;
  text-align: justify;
  line-height: 1.5;
  word-break: break-word; /* Quebra palavras longas */
  transition: background-color 0.3s ease;
}

.disabled {
  pointer-events: none;
  opacity: 0.6;
  cursor: not-allowed;
  color: #aaa;
  text-decoration: line-through;
}
.titulo-link {
  font-weight: bold;
  color: #007bff;
  text-decoration: underline;
  font-size: 1rem;
  margin-bottom: 4px;
}

.detalhe-link {
  font-size: 0.85rem;
  color: #555;
  display: block;
  text-align: justify;
  line-height: 1.4;
  text-decoration: none;
  margin-bottom: -8%; /* Reduzido */
  margin-left: 11px;
}

</style>
