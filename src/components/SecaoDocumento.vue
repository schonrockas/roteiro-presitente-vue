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
  isApresentando?: boolean

}

const props = withDefaults(defineProps<SecaoDocumentoProps>(),
    {
        placeholder: `Edição da seção do documento`,
        row: 4,
        esconderTextArea: false,
        isApresentando: false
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
  <div class="row mt-3" :class="{'screen-sharing-div': isApresentando}">
   
    <div class="col-xs-12 col-md-12">
      <h5 class="card-title" v-if="props.titulo">{{props.titulo}}</h5>
      <font-awesome-icon v-if="isApresentando" :icon="['fa', 'eye']" class="screen-sharing-icon " />
      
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
.screen-sharing-div {
  border: 2px solid #ff4d4d; /* Reddish border */
  padding: 10px;
  position: relative;
  border-radius: 5px;
  background-color: #ffe6e6; /* Light red background */
}

.screen-sharing-icon {
  position: absolute;
  top: 10px;
  right: 10px;
  font-size: 20px;
  color: #ff4d4d; /* Same reddish color as the border */
}
</style>