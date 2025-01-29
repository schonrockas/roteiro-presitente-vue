<script lang="ts" setup>
import { defineProps, defineEmits, watch, ref } from 'vue';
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
  disabled: false,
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
  ['blockquote', 'code-block'],
  ['link'],
  ['clean'],
];

</script>

<template>
  <QuillEditor
    v-if="!props.esconderTextArea"
    :id="props.id"
    v-model:content="localValue"
    :disabled="props.disabled"
    :placeholder="props.placeholder"
    theme="snow"
    :toolbar="customToolbar"
    :content-type="'html'"
    :style="{ minHeight: `${props.rows * 24}px` }"
    @keyup="emit('keyup', localValue)"
    @editor-change="emit('keyup', localValue)"
    @blur="emit('blur')"
    @click="emit('click')"
  />
</template>

<style scoped>
</style>
