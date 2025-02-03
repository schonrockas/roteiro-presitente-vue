<script lang="ts" setup>
import { defineProps, defineEmits, watch, onMounted, nextTick } from 'vue';
import { QuillEditor } from '@vueup/vue-quill';
import '@vueup/vue-quill/dist/vue-quill.snow.css';

export interface EstilizadorTextoProps {
  id: string;
  placeholder?: string;
  rows?: number;
  disabled?: boolean;
}


const props = withDefaults(defineProps<EstilizadorTextoProps>(), {
  placeholder: 'Digite aqui...',
  rows: 4,
  esconderTextArea: false,
});

const emit = defineEmits(['keyup', 'blur', 'click']);

const secaoRoteiro = defineModel<string>({required: true});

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
    const toolbars = document.querySelectorAll('.ql-toolbar');
    toolbars.forEach(toolbar => {
      const observer = new MutationObserver(() => {
        const buttons = toolbar.querySelectorAll('button, span.ql-picker, span.ql-color, span.ql-background');
        buttons.forEach((element) => {
          const classList = Array.from(element.classList);
          classList.forEach((cls) => {
            if (cls.startsWith('ql-')) {
              const key = cls.replace('ql-', '');
              if (tooltips[key] && !element.hasAttribute('title')) {
                element.setAttribute('title', tooltips[key]);
              }
            }
          });
        });
      });

      observer.observe(toolbar, { childList: true, subtree: true });
    });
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
      :id="props.id"
      :key="props.disabled"
      v-model:content="secaoRoteiro"
      :placeholder="props.disabled ? '' : props.placeholder"
      theme="snow"
      :read-only="props.disabled"    
      :toolbar="customToolbar"
      :content-type="'html'" 
      :style="{ minHeight: `${props.rows * 24}px` }"
      @keyup="emit('keyup', secaoRoteiro)"
      @selection-change="emit('keyup', secaoRoteiro)"
      @blur="emit('blur')"
      @click="emit('click')"
    />
    <div v-if="props.disabled" class="overlay"/>
  </div>
</template>

<style scoped>
  .editor-container {
  position: relative;
  background-color: rgb(134, 134, 134);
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
