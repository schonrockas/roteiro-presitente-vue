<script setup lang="ts">
import {ref} from 'vue';
import {BSpinner} from 'bootstrap-vue-next';
import {proposicaoPlaceholders} from './domain/ProposicaoPlaceholders';
import {SelectOption} from '@/components/AutocompleteAsync.vue';
import {RoteiroProposicao} from '../ordemDia/types/Proposicao';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {storeToRefs} from 'pinia';
import RoteiroProposicaoForm from '@/views/ordemDia/RoteiroProposicaoForm.vue';
import TipoProposicaoManager from './components/TipoProposicaoManager.vue';
import PlaceholdersInfo from './components/PlaceholdersInfo.vue';
import CustomProcedimentais from './components/CustomProcedimentais.vue';
import {useProposicaoModeloApi} from './composables/UseProposicaoModeloApi';
import CollapsibleCard from '@/components/CollapsibleCard.vue';

const roteiroProposicao = defineModel<RoteiroProposicao>({required: true});
const isPlaceholderCollapsed = ref(false);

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

const togglePlaceholders = (): void => {
  isPlaceholderCollapsed.value = !isPlaceholderCollapsed.value;
};

defineExpose({
  salvarModelo,
});
</script>

<template>
  <div class="proposicao-modelo-container">
    <CollapsibleCard
      title="Configuração do Modelo"
      :initially-expanded="true"
      class="mb-4"
    >
      <TipoProposicaoManager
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
      class="mt-4 position-relative"
    >
      <div
        class="main-content"
        :class="{'with-placeholders': !isPlaceholderCollapsed}"
      >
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

      <!-- Painel flutuante de placeholders redesenhado -->
      <div
        class="floating-placeholders-panel"
        :class="{collapsed: isPlaceholderCollapsed}"
      >
        <!-- Botão de collapse reimaginado -->
        <div class="collapse-button-container">
          <button
            class="collapse-button"
            :title="
              isPlaceholderCollapsed ? 'Expandir painel' : 'Recolher painel'
            "
            @click="togglePlaceholders"
          >
            <font-awesome-icon
              :icon="[
                'fas',
                isPlaceholderCollapsed ? 'chevron-left' : 'chevron-right',
              ]"
            />
          </button>
        </div>

        <!-- Cabeçalho do painel -->
        <div class="floating-header">
          <span>Placeholders disponíveis</span>
        </div>

        <!-- Conteúdo do painel -->
        <div
          v-show="!isPlaceholderCollapsed"
          class="floating-content"
        >
          <PlaceholdersInfo :placeholders="proposicaoPlaceholders" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.proposicao-modelo-container {
  width: 100%;
  overflow: visible;
}

.main-content {
  width: calc(100% - 50px);
  transition: width 0.3s ease;
}

.main-content.with-placeholders {
  width: calc(100% - 380px);
}

.floating-placeholders-panel {
  position: fixed;
  top: 50%;
  transform: translateY(-50%);
  right: 0;
  width: 360px;
  max-height: 80vh;
  background: white;
  border-radius: 8px 0 0 8px;
  box-shadow: -2px 0 10px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  transition: transform 0.3s ease;
  display: flex;
  flex-direction: column;
}

.floating-placeholders-panel.collapsed {
  transform: translateX(calc(100% - 40px)) translateY(-50%);
}

/* Botão de collapse redesenhado */
.collapse-button-container {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateX(-50%) translateY(-50%);
  z-index: 1010;
}

.collapse-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: #007bff;
  color: white;
  border: none;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
  cursor: pointer;
  transition: background-color 0.2s;
}

.collapse-button:hover {
  background-color: #0069d9;
}

.floating-header {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 12px 16px;
  background-color: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
  border-radius: 8px 0 0 0;
  font-weight: 500;
}

.floating-content {
  overflow-y: auto;
  padding: 15px;
  flex-grow: 1;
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

@media (max-width: 992px) {
  .main-content {
    width: 100%;
  }

  .floating-placeholders-panel {
    width: 300px;
  }

  .floating-placeholders-panel.collapsed {
    transform: translateX(calc(100% - 30px)) translateY(-50%);
  }
}
</style>
