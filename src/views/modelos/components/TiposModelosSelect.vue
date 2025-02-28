<script setup lang="ts">
import {SelectOption} from '@/components/AutocompleteAsync.vue';
import {BFormSelect} from 'bootstrap-vue-next';

export interface TiposModelosSelectProps {
  opcoesTipoModelo: SelectOption[];
}
defineProps<TiposModelosSelectProps>();

const tipoProposicaoSelecionada = defineModel<SelectOption | null>({
  required: true,
});

const emit = defineEmits(['change']);
</script>

<template>
  <BFormSelect
    v-model="tipoProposicaoSelecionada"
    :options="opcoesTipoModelo"
    @change="emit('change')"
  />
</template>

<style scoped></style>
