<script setup lang="ts">
import {onBeforeUnmount, onMounted, ref, watch} from 'vue';
import RoteiroForm from '@/views/roteiro/components/RoteiroForm.vue';
import {storeToRefs} from 'pinia';
import {useModeloStore} from '@/stores/useModeloStore';
import {useRoteiroModeloApi} from './composables/UseRoteiroModeloApi';
import PlaceholdersInfo from './components/PlaceholdersInfo.vue';
import {RoteiroPresidentePlaceholders} from './domain/RoteiroPresidentePlaceholders';
import {SelectOption} from '@/components/AutocompleteAsync.vue';

const tipoReuniaoSelecionada = ref<number | null>(null);
const tiposReuniao = ref<SelectOption[]>([]);

const {roteiroPresidente} = storeToRefs(useModeloStore());

const {processando, obterModeloRoteiro, salvar, obterTiposReuniao} =
  useRoteiroModeloApi(roteiroPresidente);

onMounted(async () => {
  await obterModeloRoteiro(tipoReuniaoSelecionada.value);
  tiposReuniao.value = await obterTiposReuniao();
});

const salvarModelo = (): void => {
  if (tipoReuniaoSelecionada.value) salvar(tipoReuniaoSelecionada.value);
};

defineExpose({
  salvarModelo,
});

watch(
  () => tipoReuniaoSelecionada.value,
  (novoValor) => {
    if (novoValor) {
      obterModeloRoteiro(novoValor);
    }
  }
);

onBeforeUnmount(() => {
  roteiroPresidente.value = null;
});
</script>

<template>
  <div>
    <div class="row mt-2">
      <div class="col-4">
        <BFormGroup
          id="tipo-modelo-group"
          label="Tipo de Reunião:"
        >
          <BFormSelect
            v-model="tipoReuniaoSelecionada"
            :options="tiposReuniao"
          />
        </BFormGroup>
      </div>
    </div>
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
