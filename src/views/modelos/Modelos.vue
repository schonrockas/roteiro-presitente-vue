<script setup lang="ts">
import {onUnmounted, ref, useTemplateRef, watch} from 'vue';
import {useModeloStore} from '@/stores/useModeloStore';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {storeToRefs} from 'pinia';
import SaveIcon from 'vue-material-design-icons/ContentSave.vue';
import ProposicaoModelo from './ProposicaoModelo.vue';
import RoteiroPresidenteModelo from './RoteiroPresidenteModelo.vue';
import ProcedimentalModelo from './ProcedimentalModelo.vue';
import ModeloSelect from './components/ModelosSelect.vue';
import '@/assets/styles/rodape.css';
import {opcoesModelos, TipoModeloType, TIPOS_MODELO} from './domain/Modelos';
import DestaquesModelo from '@/views/modelos/DestaquesModelo.vue';

const {usuarioLogado} = storeToRefs(useUsuarioStore());
const {roteiroProposicao, roteiroPresidente, roteiroProcedimental, roteiroDestaques} = storeToRefs(useModeloStore());
const {$reset} = useModeloStore();

const tipoModeloSelecionado = ref<TipoModeloType | null>(null);

const proposicaoModeloForm = useTemplateRef('proposicaoModeloForm');
const roteiroModeloForm = useTemplateRef('roteiroModeloForm');
const procedimentalModeloForm = useTemplateRef('procedimentalModeloForm');
const destaquesModeloForm = useTemplateRef('destaquesModeloForm');

const salvarModelo = (): void => {
  if (proposicaoModeloForm.value) proposicaoModeloForm.value?.salvarModelo();
  else if (roteiroModeloForm.value) roteiroModeloForm.value?.salvarModelo();
  else if (procedimentalModeloForm.value) procedimentalModeloForm.value?.salvarModelo();
  else if (destaquesModeloForm.value) destaquesModeloForm.value?.salvarModelo();
};

watch(tipoModeloSelecionado, (novoValor, oldValor) => {
  if (novoValor !== oldValor) {
    $reset();
  }
});

onUnmounted(() => {
  $reset();
});
</script>

<template>
  <div class="row">
    <div class="col-12 mt-4 overflow-y-auto menu-items">
      <div
        v-if="usuarioLogado"
        class="modelos-container"
      >
        <div class="modelos-content">
          <h2
            id="label-modelos"
            class="mb-3"
          >
            Cadastrar / Editar Modelos
          </h2>

          <h3
            id="label-perfil-usuario"
            class="text-muted mb-4"
          >
            {{ usuarioLogado.getPerfilAtivoLabel() }}
          </h3>

          <div class="card shadow-sm mb-4">
            <div class="card-body">
              <div class="row">
                <div class="col-md-4">
                  <ModeloSelect
                    id="tipo-modelo"
                    v-model="tipoModeloSelecionado"
                    :options="opcoesModelos"
                    label="Selecione o tipo de modelo:"
                  />
                </div>
              </div>
            </div>
          </div>

          <ProposicaoModelo
            v-if="tipoModeloSelecionado === TIPOS_MODELO.PROPOSICAO.value"
            ref="proposicaoModeloForm"
            v-model="roteiroProposicao"
            @reset-modelo="$reset"
          />

          <RoteiroPresidenteModelo
            v-if="
              tipoModeloSelecionado === TIPOS_MODELO.ROTEIRO_PRESIDENTE.value
            "
            ref="roteiroModeloForm"
            v-model="roteiroPresidente"
          />

          <ProcedimentalModelo
            v-if="tipoModeloSelecionado === TIPOS_MODELO.PROCEDIMENTAL.value"
            ref="procedimentalModeloForm"
            v-model="roteiroProcedimental"
          />

          <DestaquesModelo
            v-if="tipoModeloSelecionado === TIPOS_MODELO.DESTAQUES.value"
            ref="destaquesModeloForm"
            v-model="roteiroDestaques"
          />

          <div class="footer-spacer" />
        </div>

        <!-- Using the same menu-rodape structure as in MenuRoteiro -->
        <div class="menu-rodape">
          <div class="menu-grid">
            <button
              type="button"
              class="menu-button btn-success"
              @click="salvarModelo"
            >
              <SaveIcon :size="20" />
              Salvar
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modelos-container {
  position: relative;
  height: 100vh; /* Full viewport height */
  overflow: hidden; /* Hide overflow at container level */
}

.modelos-content {
  height: 100%;
  padding: 1rem;
  overflow-y: auto; /* Enable vertical scrolling */
  padding-bottom: 80px; /* Adjusted padding for the smaller footer */
}

.card {
  border-radius: 8px;
  border: 1px solid rgba(0, 0, 0, 0.125);
  margin-bottom: 1.5rem;
}

.footer-spacer {
  height: 60px; /* Adjusted height for footer spacing */
}

/* Make sure child components don't interfere with scrolling */
:deep(.roteiro-modelo-container),
:deep(.proposicao-modelo-container) {
  min-height: 0;
  width: 100%;
}

/* Override any overflow hidden that might be coming from parent components */
:deep(.CollapsibleCard),
:deep(.card),
:deep(.card-body) {
  overflow: visible;
}

/* Menu rodape styles are now imported from rodape.css */
</style>
