<script setup lang="ts">
import { computed } from 'vue';

export interface InputLinkProps {
    label: string
}

const props = defineProps<InputLinkProps>();

const url = defineModel<string>({required: true});

const isValidUrl = computed(() => {
  const pattern = new RegExp('((http|https)://)?(www.)?' 
  + '[a-zA-Z0-9@:%._\\+~#?&//=]{2,256}\\.[a-z]'
  + '{2,6}\\b([-a-zA-Z0-9@:%._\\+~#?&//=]*)');
  return !!pattern.test(url.value);
});

const openLink = () => {
  if (isValidUrl.value) {
    window.open(url.value.startsWith('http') 
        ? url.value 
        : `http://${url.value}`, '_blank');
  }
}

const emit = defineEmits(['blur']);

const emitirBlur = () => {
  emit("blur");
}
</script>

<template>
   <BFormGroup>
      <BInputGroup>
        <BFormInput 
            v-model="url" 
            :state="isValidUrl" 
            placeholder="Insira um link"
            @blur="emitirBlur" />
        <BButton @click="openLink" :disabled="!isValidUrl">Abrir link</BButton>
      </BInputGroup>
      <BFormInvalidFeedback v-if="!isValidUrl && url">
        Insira um link válido
      </BFormInvalidFeedback>
    </BFormGroup>
</template>

<style lang="">
</style>