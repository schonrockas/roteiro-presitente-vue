<script setup lang="ts">
import {onMounted} from 'vue';
import {BSpinner} from 'bootstrap-vue-next';
import {procedimentalPlaceholders} from './domain/ProcedimentalPlaceholders';
import {RoteiroProcedimental} from '@/views/ordemDia/types/Procedimental';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {storeToRefs} from 'pinia';
import PlaceholdersInfo from './components/PlaceholdersInfo.vue';
import CollapsibleCard from '@/components/CollapsibleCard.vue';
import {useProcedimentalModeloApi} from './composables/UseProcedimentalModeloApi';
import ItemProcedimentalForm from '@/views/ordemDia/ItemProcedimentalForm.vue';

const roteiroProcedimental = defineModel<RoteiroProcedimental>({required: true});

const {usuarioLogado} = storeToRefs(useUsuarioStore());

const {obterModeloRoteiro, salvarModelo, processando} = useProcedimentalModeloApi(
  roteiroProcedimental
);

onMounted(async () => {
  if (usuarioLogado.value?.getPerfilAtivo()) {
    await obterModeloRoteiro();
  }
});

defineExpose({
  salvarModelo,
});
</script>

<template>
  <div class="procedimento-modelo-container">
    <div class="alert alert-info">
      <font-awesome-icon
        :icon="['fas', 'info-circle']"
        class="me-2"
      />
      Configure o modelo padrão para procedimentais. Este modelo será aplicado aos procedimentais das proposições.
    </div>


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
      <span class="text-muted">Carregando modelo procedimental...</span>
    </div>

    <div
      v-if="roteiroProcedimental && roteiroProcedimental.isVisivel && !processando"
      class="mt-4"
    >
      <CollapsibleCard
        title="Conteúdo do Modelo Procedimental"
        class="mt-4"
      >
        <div class="row">
          <!-- Using ItemProcedimentalForm for all sections -->
          <ItemProcedimentalForm
            v-model="roteiroProcedimental"
            :is-modelo="true"
            :show-oradores="false"
            :show-autor-selection="false"
          />
        </div>
      </CollapsibleCard>

      <!-- Self-contained PlaceholdersInfo component -->
      <PlaceholdersInfo
        :placeholders="procedimentalPlaceholders"
        title="Placeholders disponíveis"
      />
    </div>
  </div>
</template>

<style scoped>
.procedimento-modelo-container {
  width: 100%;
  overflow: visible;
}

/* Form styling */
.form-label {
  color: #495057;
  margin-bottom: 0.5rem;
}

.form-control {
  border-radius: 6px;
  border: 1px solid #ced4da;
  padding: 0.75rem;
}

.form-control:focus {
  border-color: #0d6efd;
  box-shadow: 0 0 0 0.2rem rgba(13, 110, 253, 0.25);
}

.alert-info {
  border-left: 4px solid #0dcaf0;
  background-color: rgba(13, 202, 240, 0.1);
  border-radius: 6px;
}
</style>
