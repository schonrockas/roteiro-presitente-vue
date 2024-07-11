<script setup lang="ts">
export interface SecaoDocumentoProps{
  id: string,
  titulo?: string,
  placeholder?: string,
  row?: number

}

const props = withDefaults(defineProps<SecaoDocumentoProps>(),
    {
        placeholder: `Edição da seção do documento`,
        row: 4
      }
);

const value = defineModel({required: true});

</script>

<template>
  <div class="row mt-3">
    <div class="col-xs-12 col-md-12">
      <h5 class="card-title" v-if="props.titulo">{{props.titulo}}</h5>
      <div class="form-group">
        <BFormTextarea
            :id="props.id"
            v-model="value"
            :rows="row"
            :placeholder="props.placeholder"
        ></BFormTextarea>
        <slot name="conteudoSecao"></slot>
      </div>
    </div>
  </div>
</template>

<style scoped>

</style>