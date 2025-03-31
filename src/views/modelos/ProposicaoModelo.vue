<script setup lang="ts">
import {ref} from 'vue';
import {BSpinner} from 'bootstrap-vue-next';
import {proposicaoPlaceholders} from './domain/ProposicaoPlaceholders';
import {SelectOption} from '@/components/AutocompleteAsync.vue';
import {RoteiroProposicao} from '../ordemDia/types/Proposicao';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {storeToRefs} from 'pinia';
import RoteiroProposicaoForm from '@/views/ordemDia/RoteiroProposicaoForm.vue';
import TipoModeloManager from './components/TipoProposicaoManager.vue';
import PlaceholdersInfo from './components/PlaceholdersInfo.vue';
import CustomProcedimentais from './components/CustomProcedimentais.vue';
import {useProposicaoModeloApi} from './composables/UseProposicaoModeloApi';
import CollapsibleCard from '@/components/CollapsibleCard.vue';

const roteiroProposicao = defineModel<RoteiroProposicao>({required: true});

const {usuarioLogado} = storeToRefs(useUsuarioStore());

const tipoProposicaoSelecionada = ref<SelectOption | null>(null);

export interface ProposicaoModeloEmits {
  (event: 'resetModelo', payload: void): void;
}

const emit = defineEmits<ProposicaoModeloEmits>();

const {obterModeloRoteiro, salvarModelo, processando} = useProposicaoModeloApi(
  roteiroProposicao,
  tipoProposicaoSelecionada
);

const handleResetModelo = (): void => {
  emit('resetModelo');
};

defineExpose({
  salvarModelo,
});
</script>

<template>
  <div class="proposicao-modelo-container">
    <!-- Configuration section using CollapsibleCard -->
    <CollapsibleCard
      title="Configuração do Modelo"
      :initially-expanded="true"
      class="mb-4"
    >
      <TipoModeloManager
        v-model="tipoProposicaoSelecionada"
        :perfil-ativo="usuarioLogado?.getPerfilAtivo()"
        @modelo-selected="obterModeloRoteiro"
        @reset-modelo="handleResetModelo"
      />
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
      <span class="text-muted">Carregando modelo da proposição...</span>
    </div>

    <div
      v-if="roteiroProposicao.isVisivel && !processando"
      class="mt-4"
    >
      <!-- Placeholders card -->
      <CollapsibleCard
        title="Placeholders disponíveis"
        :initially-expanded="true"
      >
        <PlaceholdersInfo :placeholders="proposicaoPlaceholders" />
      </CollapsibleCard>

      <!-- Content section -->
      <CollapsibleCard
        title="Conteúdo da Proposição"
        class="mt-4"
      >
        <RoteiroProposicaoForm
          v-model="roteiroProposicao"
          :enable-edit-titulo="true"
          :is-modelo="true"
        >
          <template #procedimental-retirada-pauta>
            <CustomProcedimentais
              label="Espaço para VOTAÇÃO NOMINAL RETIRADA DE PAUTA"
              class="mt-3"
            />
            <CustomProcedimentais
              label="Espaço para Requerimento de RETIRADA DE PAUTA"
              class="mt-1"
            />
          </template>

          <template #procedimental-adiamento-discussao>
            <CustomProcedimentais
              label="Espaço para VOTAÇÃO NOMINAL DE ADIAMENTO DA DISCUSSÃO"
              class="mt-3"
            />
            <CustomProcedimentais
              label="Espaço para Requerimento de ADIAMENTO DA DISCUSSÃO"
              class="mt-1"
            />
          </template>

          <template #oradores-discussao>
            <CustomProcedimentais
              label="Espaço para ORADORES da DISCUSSÃO"
              class="mt-3"
            />
          </template>

          <template #procedimental-encerramento-discussao>
            <CustomProcedimentais
              label="Espaço para VOTAÇÃO NOMINAL DE ENCERRAMENTO DISCUSSAO"
              class="mt-3"
            />
            <CustomProcedimentais
              label="Espaço para Requerimento DE ENCERRAMENTO DISCUSSAO"
              class="mt-1"
            />
          </template>

          <template #procedimental-adiamento-votacao>
            <CustomProcedimentais
              label="Espaço para VOTAÇÃO NOMINAL DE ADIAMENTO DA VOTAÇÃO"
              class="mt-3"
            />
            <CustomProcedimentais
              label="Espaço para Requerimento de ADIAMENTO DA VOTAÇÃO"
              class="mt-1"
            />
          </template>

          <template #oradores-encaminhamento>
            <CustomProcedimentais
              label="Espaço para ORADORES do ENCAMINHAMENTO"
              class="mt-3"
            />
          </template>

          <template #procedimental-votacao-nominal>
            <CustomProcedimentais
              label="Espaço para Requerimento de VOTAÇÃO NOMINAL"
              class="mt-3"
            />
          </template>

          <template #procedimental-votacao-nominal-destaques>
            <CustomProcedimentais
              label="Espaço para VOTAÇÃO NOMINAL DE DESTAQUE"
              class="mt-3"
            />
          </template>

          <template #procedimental-destaques>
            <CustomProcedimentais
              label="Espaço para PROCEDIMENTAIS DE DESTAQUE"
              class="mt-1"
            />
          </template>

          <template #procedimental-quebra-intersticio>
            <CustomProcedimentais
              label="Espaço para PROCEDIMENTAIS DE QUEBRA DE INTERSTICIO"
              class="mt-1"
            />
          </template>
        </RoteiroProposicaoForm>
      </CollapsibleCard>
    </div>
  </div>
</template>

<style scoped>
.proposicao-modelo-container {
  width: 100%;
  overflow: visible;
}

/* Style for consistent form controls across the app */
:deep(.form-control),
:deep(.form-select),
:deep(.b-form-select) {
  height: 46px;
  font-size: 1rem;
  border-radius: 4px;
}

/* Ensure placeholder tables don't cause horizontal scrolling */
:deep(.table-container) {
  max-width: 100%;
  overflow-x: auto;
}
</style>
