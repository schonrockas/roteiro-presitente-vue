<script lang="ts" setup>
import { defineProps, defineEmits, ref, watch } from 'vue';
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


const value = ref(props.modelValue);

watch(
  () => props.modelValue,
  (newValue) => {
    value.value = newValue;
  }
);

watch(value, (newValue) => {
  emit('update:modelValue', newValue);
});
</script>

<template>
  <QuillEditor
    v-if="!props.esconderTextArea"
    :id="props.id"
    v-model="value"
    :disabled="props.disabled"
    :placeholder="props.placeholder"
    theme="snow"
    @keyup="emit('keyup', value)"
    @blur="emit('blur')"
    @click="emit('click')"
  />
</template>

<style scoped>
</style>
