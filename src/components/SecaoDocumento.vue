<script setup lang="ts">
import { ref, watch, defineModel } from 'vue';

export interface SecaoDocumentoProps{
  id: string,
  titulo?: string,
  placeholder?: string,
  row?: number,
  esconderTextArea?: boolean,
  emEdicao?: boolean,
  msgEdicao?: string,
  isApresentando?: boolean,
  ancora?: string

}

const props = withDefaults(defineProps<SecaoDocumentoProps>(),
    {
        placeholder: `Edição da seção do documento`,
        row: 4,
        esconderTextArea: false,
        isApresentando: false,
        ancora: ''
      }
);

const value = defineModel({required: true});

const emit = defineEmits(['keyup', 'blur']);

const disabled = ref(false);

watch(() => props.emEdicao, (novoValor) => {
  disabled.value = novoValor;
});

</script>

<template>
  <div class="row mt-3" :class="{'screen-sharing-div': isApresentando}" :id="ancora">
    <div class="col-xs-12 col-md-12">
      <h5 class="card-title" v-if="props.titulo">{{props.titulo}}</h5>
      <font-awesome-icon v-if="isApresentando" :icon="['fa', 'desktop']" class="screen-sharing-icon efeito-pulse" />
      
      <BFormGroup
        :label-for="props.id"
        :invalid-feedback="msgEdicao"
        :state="!emEdicao"
        class="mb-0"
      >
        <BFormTextarea
            v-if="!esconderTextArea"
            :id="props.id"
            v-model="value"
            :disabled="disabled"
            :rows="row"
            :placeholder="props.placeholder"
            @keyup="emit('keyup')"
            @blur="emit('blur')"
        />
        <slot name="conteudoSecao"></slot>
      </BFormGroup>
    </div>
  </div>
</template>

<style scoped>

</style>