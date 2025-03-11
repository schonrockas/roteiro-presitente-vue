<script setup lang="ts">
import {onBeforeUnmount, onMounted} from 'vue';
import RoteiroForm from '@/views/roteiro/RoteiroForm.vue';
import {storeToRefs} from 'pinia';
import {useModeloStore} from '@/stores/useModeloStore';
import {useRoteiroModeloApi} from './composables/UseRoteiroModeloApi';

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
    <RoteiroForm
      v-if="roteiroPresidente && !processando"
      v-model="roteiroPresidente"
      :secao-roteiro-em-apresentacao="''"
      :is-edicao="false"
      :titulo-editavel="true"
    />
  </div>
</template>

<style scoped></style>
