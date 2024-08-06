<script setup lang="ts">
export interface SecaoDocumentoProps{
  id: string,
  titulo?: string,
  placeholder?: string,
  row?: number,
  esconderTextArea?: boolean

}

const props = withDefaults(defineProps<SecaoDocumentoProps>(),
    {
        placeholder: `Edição da seção do documento`,
        row: 4,
        esconderTextArea: false
      }
);

const value = defineModel({required: true});

const emit = defineEmits(['blur']);

const emitirBlur = () => {
  emit("blur");
}


</script>

<template>
  <div class="row mt-3">
    <div class="col-xs-12 col-md-12">
      <h5 class="card-title" v-if="props.titulo">{{props.titulo}}</h5>
      <div class="form-group">
        <BFormTextarea
            v-if="!esconderTextArea"
            :id="props.id"
            v-model="value"
            :rows="row"
            :placeholder="props.placeholder"
            @blur="emitirBlur"
        />
        <slot name="conteudoSecao"></slot>
      </div>
    </div>
  </div>
</template>

<style scoped>

</style>