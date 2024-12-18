<script setup lang="ts">
import {computed, ref, watch} from 'vue';

export interface InputLinkProps {
  label: string;
  emEdicao?: boolean;
  msgEdicao?: string;
}

const props = defineProps<InputLinkProps>();

const url = defineModel<string>({required: true});

const disabled = ref(false);

const isValidUrl = computed((): boolean => {
  const pattern = new RegExp(
    '((http|https)://)?(www.)?' +
      '[a-zA-Z0-9@:%._\\+~#?&//=]{2,256}\\.[a-z]' +
      '{2,6}\\b([-a-zA-Z0-9@:%._\\+~#?&//=]*)'
  );
  return !!pattern.test(url.value);
});

const openLink = (): void => {
  if (isValidUrl.value) {
    window.open(
      url.value.startsWith('http') ? url.value : `http://${url.value}`,
      '_blank'
    );
  }
};

const emit = defineEmits(['keyup', 'blur']);

watch(
  () => props.emEdicao,
  (novoValor) => {
    disabled.value = novoValor;
  }
);
</script>

<template>
  <BFormGroup
    :invalid-feedback="msgEdicao"
    :state="!emEdicao"
    class="mb-0"
  >
    <BInputGroup>
      <BFormInput
        v-model="url"
        :state="isValidUrl"
        placeholder="Insira um link"
        :disabled="disabled"
        @blur="emit('blur')"
        @keyup="emit('keyup')"
      />
      <BButton
        @click="openLink"
        :disabled="!isValidUrl"
      >
        Abrir link
      </BButton>
    </BInputGroup>
    <BFormInvalidFeedback v-if="!isValidUrl && url">
      Insira um link válido
    </BFormInvalidFeedback>
  </BFormGroup>
</template>

<style lang=""></style>
