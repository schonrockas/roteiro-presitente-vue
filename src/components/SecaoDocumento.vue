<script setup lang="ts">
import { ref, watch } from 'vue';

export interface SecaoDocumentoProps{
  id: string,
  titulo?: string,
  placeholder?: string,
  row?: number,
  esconderTextArea?: boolean,
  emEdicaoPor?: string

}

const props = withDefaults(defineProps<SecaoDocumentoProps>(),
    {
        placeholder: `Edição da seção do documento`,
        row: 4,
        esconderTextArea: false
      }
);

const value = defineModel({required: true});

const emit = defineEmits(['keyup', 'blur']);

const disabled = ref(false);

watch(() => props.emEdicaoPor, (novoValor) => {
  if(!novoValor || novoValor?.length === 0){
    disabled.value = false;
  } else {
    disabled.value = true;
  }
});

</script>

<template>
  <div class="row mt-3">
    <div class="col-xs-12 col-md-12">
      <h5 class="card-title" v-if="props.titulo">{{props.titulo}}</h5>
      <BFormGroup
        :label-for="props.id"
        :invalid-feedback="emEdicaoPor"
        :state="!emEdicaoPor || emEdicaoPor.length == 0"
        class="mb-0"
      >
        <BFormTextarea
            v-if="!esconderTextArea"
            :id="props.id"
            v-model="value"
            :rows="row"
            :disabled="disabled"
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