<script setup lang="ts">
import { Orador } from '@/models/roteiro';


export interface OradoresProps {
    oradores: Orador[]
}

const props = defineProps<OradoresProps>();

const fields = [
        { key: 'textoAnuncio', label: 'Oradores' },
        { key: 'jaFalou', label: 'Falou?' }
      ]

</script>
<template>
    <b-table :items="props.oradores" :fields="fields">
      <template #cell(textoAnuncio)="data">
        {{ data.item.textoAnuncio }}
      </template>
      <template #cell(jaFalou)="data">
        <b-form-checkbox v-model="data.item.jaFalou"></b-form-checkbox>
      </template>
    </b-table>
  </template>
<style>
    
</style>