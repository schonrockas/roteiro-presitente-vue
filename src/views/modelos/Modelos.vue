<script setup lang="ts">
import {onUnmounted, ref, useTemplateRef, watch} from 'vue';
import {useModeloStore} from '@/stores/useModeloStore';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {storeToRefs} from 'pinia';
import ProposicaoModelo from './ProposicaoModelo.vue';
import RoteiroPresidenteModelo from './RoteiroPresidenteModelo.vue';

const {usuarioLogado} = storeToRefs(useUsuarioStore());
const {roteiroProposicao, roteiroPresidente} = storeToRefs(useModeloStore());
const {$reset} = useModeloStore();

const TIPOS_MODELO = {
  ROTEIRO_PRESIDENTE: {value: 'ROTEIRO_PRESIDENTE', text: 'Roteiro Presidente'},
  PROPOSICAO: {value: 'PROPOSICAO', text: 'Proposição'},
} as const;

export type TipoModeloType =
  (typeof TIPOS_MODELO)[keyof typeof TIPOS_MODELO]['value'];

const tipoModeloSelecionado = ref<TipoModeloType | null>(null);

const proposicaoModeloForm = useTemplateRef('proposicaoModeloForm');
const roteiroModeloForm = useTemplateRef('roteiroModeloForm');

const salvarModelo = (): void => {
  if (proposicaoModeloForm.value) proposicaoModeloForm.value?.salvarModelo();
  else if (roteiroModeloForm.value) roteiroModeloForm.value?.salvarModelo();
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
  <div
    v-if="usuarioLogado"
    class="row overflow-y-auto menu-items mb-5"
  >
    <h2>
      {{
        `Cadastrar / Editar Modelos (${usuarioLogado.getPerfilAtivoLabel()})`
      }}
    </h2>

    <div class="row mt-2">
      <div class="col-4">
        <BFormGroup
          id="tipo-modelo-group"
          label="Selecione o tipo de modelo:"
        >
          <BFormSelect
            v-model="tipoModeloSelecionado"
            :options="[
              {
                text: TIPOS_MODELO.ROTEIRO_PRESIDENTE.text,
                value: TIPOS_MODELO.ROTEIRO_PRESIDENTE.value,
              },
              {
                text: TIPOS_MODELO.PROPOSICAO.text,
                value: TIPOS_MODELO.PROPOSICAO.value,
              },
            ]"
          />
        </BFormGroup>
      </div>
    </div>

    <!-- <div class="row"> -->
    <ProposicaoModelo
      v-if="tipoModeloSelecionado === TIPOS_MODELO.PROPOSICAO.value"
      ref="proposicaoModeloForm"
      v-model="roteiroProposicao"
      @reset-modelo="$reset"
    />
    <!-- </div> -->

    <RoteiroPresidenteModelo
      v-if="tipoModeloSelecionado === TIPOS_MODELO.ROTEIRO_PRESIDENTE.value"
      ref="roteiroModeloForm"
      v-model="roteiroPresidente"
    />

    <div class="floating-bar">
      <button
        class="btn btn-primary"
        @click="salvarModelo"
      >
        Salvar
      </button>
    </div>
  </div>
</template>

<style scoped>
.button-container {
  display: flex;
  justify-content: left;
  bottom: 10px;
  width: 100%;
}

.floating-bar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 1200px;
  background-color: white;
  box-shadow: 0 -2px 5px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: flex-end;
  padding: 10px 20px;
  z-index: 1000;
}

.button-container {
  display: flex;
  justify-content: left;
  bottom: 10px;
  width: 100%;
}
</style>
