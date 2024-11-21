<script setup lang="ts">
import {onMounted, ref} from 'vue';
import {SelectOption} from '@/components/AutocompleteAsync.vue';
import axios from '@/plugins/axios';
import {BFormSelect} from 'bootstrap-vue-next';


const opcoesTipoModelo = ref<SelectOption[]>([]);

const obterTiposModelo = async () => {
  const {data} = await axios.get<SelectOption[]>('/v1/modelo/tipoModelo.select');
  opcoesTipoModelo.value = data;
}

onMounted( () => {
  obterTiposModelo();
});

defineExpose({
  obterTiposModelo
});

const tipoProposicaoSelecionada = defineModel<SelectOption>({required: true});

const emit = defineEmits();
</script>

<template>
  <BFormSelect v-model="tipoProposicaoSelecionada"
               @change="emit('change')"
               :options="opcoesTipoModelo"></BFormSelect>
</template>

<style scoped>

</style>