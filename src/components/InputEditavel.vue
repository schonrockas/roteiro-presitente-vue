```vue
<script setup lang="ts">
import {ref, defineModel, useTemplateRef} from 'vue';

export interface InputEditavelProps {
  disabled?: boolean;
  textClass?: string;
}

const props = withDefaults(defineProps<InputEditavelProps>(), {
  disabled: false,
  textClass: '',
});

const isEditando = ref(false);
const textoEditavel = defineModel<string>({required: true});
const inputRef = useTemplateRef('inputRef');

const toggleEdicao = (): void => {
  isEditando.value = !isEditando.value;
};

// watch(isEditando, async (newVal) => {
//   if (newVal) {
//     await nextTick();
//     const inputElement =
//       inputRef.value?.$refs.input ||
//       inputRef.value?.$el?.querySelector('input');
//     if (inputElement) {
//       inputElement.focus();
//       inputElement.select();
//     }
//   }
// });
</script>

<template>
  <div class="input-container">
    <BFormInput
      v-if="isEditando"
      ref="inputRef"
      v-model="textoEditavel"
      :class="[
        'label',
        'input-editavel',
        'border-transparent',
        props.textClass,
      ]"
      :disabled="disabled"
      @blur="toggleEdicao"
      @keyup.enter="toggleEdicao"
    />
    <span
      v-else
      :class="['label', 'input-editavel', props.textClass]"
      @click="toggleEdicao"
    >
      {{ textoEditavel }}
    </span>
  </div>
</template>

<style scoped>
.input-container {
  display: inline-block;
  width: 100%;
}

.input-editavel {
  width: 100%;
  font-size: 16px;
  padding: 8px;
  box-sizing: border-box;
}

.border-transparent {
  border-color: transparent !important;
}
.h5 {
  font-size: 1.25rem;
  font-weight: 500;
  margin-top: 0;
  margin-bottom: 0.5rem;
}
</style>
