<script setup lang="ts">
import {onBeforeUnmount, onMounted} from 'vue';
import RoteiroForm from '@/views/roteiro/components/RoteiroForm.vue';
import {storeToRefs} from 'pinia';
import {useModeloStore} from '@/stores/useModeloStore';
import {useRoteiroModeloApi} from './composables/UseRoteiroModeloApi';
import PlaceholdersInfo from './components/PlaceholdersInfo.vue';
import {RoteiroPresidentePlaceholders} from './domain/RoteiroPresidentePlaceholders';

const {roteiroPresidente} = storeToRefs(useModeloStore());

const {processando, obterModeloRoteiro, salvarModelo} =
  useRoteiroModeloApi(roteiroPresidente);

onMounted(async () => {
  await obterModeloRoteiro();
});

defineExpose({
  salvarModelo,
});

onBeforeUnmount(() => {
  roteiroPresidente.value = null;
});
</script>

<template>
  <div>
    <div
      v-if="processando"
      class="d-flex justify-content-center align-items-center w-100 mt-4"
      style="min-height: 200px"
    >
      <BSpinner
        label="Carregando..."
        type="border"
        variant="success"
      />
    </div>
    <div
      v-else
      class="mt-4"
    >
      <PlaceholdersInfo :placeholders="RoteiroPresidentePlaceholders" />
      <RoteiroForm
        v-if="roteiroPresidente"
        v-model="roteiroPresidente"
        :secao-roteiro-em-apresentacao="''"
        :is-edicao="false"
        :titulo-editavel="true"
      />
    </div>
  </div>
</template>

<style scoped></style>
