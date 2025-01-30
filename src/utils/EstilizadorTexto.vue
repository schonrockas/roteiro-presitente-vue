<script lang="ts" setup>
import { defineProps, defineEmits, watch, ref, onMounted, nextTick } from 'vue';
import { QuillEditor } from '@vueup/vue-quill';
import '@vueup/vue-quill/dist/vue-quill.snow.css';

export interface EstilizadorTextoProps {
  id: string;
  placeholder?: string;
  rows?: number;
  modelValue?: string;
  disabled?: boolean;
  esconderTextArea?: boolean;
}


const props = withDefaults(defineProps<EstilizadorTextoProps>(), {
  placeholder: 'Digite aqui...',
  rows: 4,
  modelValue: '',
  esconderTextArea: false,
});

const emit = defineEmits(['update:modelValue', 'keyup', 'blur', 'click']);

const localValue = ref(props.modelValue || '');

watch(
  () => props.modelValue,
  (newValue) => {
    localValue.value = newValue || '';
  }
);

watch(localValue, (newValue) => {
  emit('update:modelValue', newValue);
});


const customToolbar = [
  [{ font: [] }],
  [{ header: [1, 2, 3, 4, 5, 6, false] }],
  [{ size: ['small', false, 'large', 'huge'] }],
  ['bold', 'italic', 'underline', 'strike'],
  [{ color: [] }, { background: [] }],
  [{ script: 'sub' }, { script: 'super' }],
  [{ list: 'ordered' }, { list: 'bullet' }, { indent: '-1' }, { indent: '+1' }],
  [{ direction: 'rtl' }],
  [{ align: [] }],
  ['link'],
  ['clean'],
];

const tooltips: Record<string, string> = {
  font: 'Fonte',
  header: 'Cabeçalho',
  size: 'Tamanho do Texto',
  bold: 'Negrito',
  italic: 'Itálico',
  underline: 'Sublinhado',
  strike: 'Tachado',
  color: 'Cor do Texto',
  background: 'Cor de Fundo',
  script: 'Sobrescrito/Subscrito',
  'script-sub': 'Subscrito',
  'script-super': 'Sobrescrito',
  'list-ordered': 'Lista Ordenada',
  'list-bullet': 'Lista com Marcadores',
  'indent-1': 'Diminuir Recuo',
  'indent+1': 'Aumentar Recuo',
  direction: 'Direção do Texto (RTL)',
  align: 'Alinhamento do Texto',
  blockquote: 'Bloco de Citação',
  'code-block': 'Bloco de Código',
  link: 'Inserir Link',
  clean: 'Remover Formatação'
};

const addTooltipsToToolbar = (): void => {
  nextTick(() => {
    const toolbar = document.querySelector('.ql-toolbar');
    if (toolbar) {
      const buttons = toolbar.querySelectorAll('button, span.ql-picker, span.ql-color, span.ql-background');
      buttons.forEach((element) => {
        const classList = Array.from(element.classList);
        classList.forEach((cls) => {
          if (cls.startsWith('ql-')) {
            const key = cls.replace('ql-', '');
            if (tooltips[key]) {
              element.setAttribute('title', tooltips[key]);
            }
          }
        });
      });
    }
  });
};

onMounted((): void => {
  addTooltipsToToolbar();
});

watch(() => props.disabled, () => {
  nextTick(() => {
    addTooltipsToToolbar();
  });
});
</script>

<template>
  <div class="editor-container">
    <QuillEditor
      v-if="!props.esconderTextArea"
      :id="props.id"
      :key="props.disabled"
      v-model:content="localValue"
      :placeholder="props.disabled ? '' : props.placeholder"
      theme="snow"
      :read-only="props.disabled"    
      :toolbar="customToolbar"
      :content-type="'html'" 
      :style="{ minHeight: `${props.rows * 24}px` }"
      @keyup="emit('keyup', localValue)"
      @selection-change="emit('keyup', localValue)"
      @blur="emit('blur')"
      @click="emit('click')"
    />
    <!-- Div invisível sobrepondo o editor quando estiver bloqueado -->
    <div v-if="props.disabled" class="overlay"/>
  </div>
</template>

<style scoped>
  .editor-container {
  position: relative;
}

.overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: transparent;
  cursor: not-allowed;
  z-index: 10;
}
</style>
