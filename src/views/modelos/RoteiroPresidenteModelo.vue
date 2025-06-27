<script setup lang="ts">
import {onBeforeUnmount, onMounted, watch} from 'vue';
import {BSpinner} from 'bootstrap-vue-next';
import RoteiroForm from '@/views/roteiro/components/RoteiroForm.vue';
import {storeToRefs} from 'pinia';
import {useModeloStore} from '@/stores/useModeloStore';
import {useRoteiroModeloApi} from './composables/UseRoteiroModeloApi';
import PlaceholdersInfo from './components/PlaceholdersInfo.vue';
import {RoteiroPresidentePlaceholders} from './domain/RoteiroPresidentePlaceholders';
import ModeloSelect from './components/ModelosSelect.vue';
import CollapsibleCard from '@/components/CollapsibleCard.vue';
import {useCustomToast} from '@/utils/messageToast';

const {roteiroPresidente} = storeToRefs(useModeloStore());

const {
  processando,
  obterModeloRoteiro,
  salvar,
  obterTiposReuniao,
  tipoReuniaoSelecionada,
  tiposReuniao,
} = useRoteiroModeloApi(roteiroPresidente);

const msg = useCustomToast();

onMounted(async () => {
  try {
    tiposReuniao.value = await obterTiposReuniao();
  } catch (error) {
    msg.showError(
      'Erro ao obter os tipos de reunião. Por favor, tente novamente mais tarde.'
    );
  }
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
  <div class="roteiro-modelo-container">
    <CollapsibleCard
      title="Configuração do Roteiro"
      :initially-expanded="true"
      class="mb-4"
    >
      <div class="row align-items-center">
        <div class="col-md-4">
          <ModeloSelect
            id="tipo-reuniao"
            v-model="tipoReuniaoSelecionada"
            :options="tiposReuniao"
            label="Tipo de Reunião:"
          />
        </div>
      </div>
    </CollapsibleCard>

    <div
      v-if="processando"
      class="d-flex justify-content-center align-items-center w-100 my-5"
      style="min-height: 200px"
    >
      <BSpinner
        label="Carregando..."
        type="border"
        variant="success"
        class="me-2"
      />
      <span class="text-muted">Carregando modelo do roteiro...</span>
    </div>

    <div
      v-if="!processando && tipoReuniaoSelecionada"
      class="mt-4"
    >
      <CollapsibleCard
        title="Conteúdo do Roteiro"
        class="mt-4"
      >
        <RoteiroForm
          v-if="roteiroPresidente"
          v-model="roteiroPresidente"
          :secao-roteiro-em-apresentacao="''"
          :is-edicao="false"
          :titulo-editavel="true"
        />
      </CollapsibleCard>

      <!-- Self-contained PlaceholdersInfo component -->
      <PlaceholdersInfo
        :placeholders="RoteiroPresidentePlaceholders"
        title="Placeholders disponíveis"
      />
    </div>
  </div>
</template>

<style scoped>
.roteiro-modelo-container {
  width: 100%;
  overflow: visible;
}

/* Preservando os estilos existentes */
:deep(.form-control),
:deep(.form-select),
:deep(.b-form-select) {
  height: 46px;
  font-size: 1rem;
  border-radius: 4px;
}

:deep(.table-container) {
  max-width: 100%;
  overflow-x: auto;
}
</style>
