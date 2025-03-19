<script setup lang="ts">
import { ref, defineModel, useTemplateRef, watch } from 'vue';

export interface InputEditavelProps {
  disabled?: boolean;
  textClass?: string;
  //boolean para habilitar caracteres restantes
  enabledCaracteresRestantes?: boolean;
}

const props = withDefaults(defineProps<InputEditavelProps>(), {
  disabled: false,
  textClass: '',
  enabledCaracteresRestantes: false,
});

const isEditando = ref(false);
const maxCaracteres = 80;
const textoEditavel = defineModel<string>({ required: true });
const inputRef = useTemplateRef('inputRef');

const caracteresRestantes = ref(maxCaracteres - (textoEditavel.value?.length || 0));

watch(
  () => textoEditavel.value,
  (novoValor) => {
    if (novoValor.length > maxCaracteres) {
      textoEditavel.value = novoValor.slice(0, maxCaracteres);
    }
    caracteresRestantes.value = maxCaracteres - textoEditavel.value.length;
  }
);

const toggleEdicao = (): void => {
  isEditando.value = !isEditando.value;
};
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
        { 'border-danger': caracteresRestantes < 1 }, 
        props.textClass
      ]"
      :disabled="disabled"
      :maxlength="maxCaracteres"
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
    <div 
      v-if="enabledCaracteresRestantes && (isEditando && !disabled)" 
      class="mt-1"
    >
      <small 
        v-if="caracteresRestantes >= 1" 
        class="text-muted"
      >
        {{ caracteresRestantes }} caracteres restantes
      </small>
      <small 
        v-else 
        class="text-danger"
      >
        Limite máximo de {{ maxCaracteres }} caracteres foi atingido!
      </small>
    </div>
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

.border-danger {
  border: 2px solid #dc3545 !important;
}

.h5 {
  font-size: 1.25rem;
  font-weight: 500;
  margin-top: 0;
  margin-bottom: 0.5rem;
}
</style>
