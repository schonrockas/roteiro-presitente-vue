<script setup lang="ts">
import {Roteiro} from '../roteiro/domain/roteiro';
import RoteiroForm from '@/views/roteiro/RoteiroForm.vue';

const roteiro = defineModel<Roteiro>({required: true});
</script>

<template>
  <RoteiroForm
    v-model="roteiro"
    :secao-roteiro-em-apresentacao="''"
    :is-edicao="false"
  />
</template>

<style scoped></style>
