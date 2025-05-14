<script setup lang="ts">
import {onBeforeUnmount, onMounted, ref, watch} from 'vue';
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
const isPlaceholderCollapsed = ref(false);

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

const togglePlaceholders = (): void => {
  isPlaceholderCollapsed.value = !isPlaceholderCollapsed.value;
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
      <div
        class="main-content"
        :class="{'with-placeholders': !isPlaceholderCollapsed}"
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
      </div>
      <!-- Painel flutuante de placeholders -->
      <div
        class="floating-placeholders-panel"
        :class="{collapsed: isPlaceholderCollapsed}"
      >
        <!-- Botão de collapse -->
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
          <PlaceholdersInfo :placeholders="RoteiroPresidentePlaceholders" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.roteiro-modelo-container {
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
