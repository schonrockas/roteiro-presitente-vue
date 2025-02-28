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
import {useModeloApi} from './composables/UseModeloApi';

const roteiroProposicao = defineModel<RoteiroProposicao>({required: true});

const {usuarioLogado} = storeToRefs(useUsuarioStore());

const tipoProposicaoSelecionada = ref<SelectOption | null>(null);
const processando = ref(false);

export interface ProposicaoModeloEmits {
  (event: 'resetModelo', payload: void): void;
}

const emit = defineEmits<ProposicaoModeloEmits>();

const {obterModeloRoteiro, salvarModelo} = useModeloApi(
  roteiroProposicao,
  tipoProposicaoSelecionada,
  processando
);

const handleResetModelo = (): void => {
  emit('resetModelo');
};

defineExpose({
  salvarModelo,
});
</script>

<template>
  <div>
    <TipoModeloManager
      v-model="tipoProposicaoSelecionada"
      :perfil-ativo="usuarioLogado?.getPerfilAtivo()"
      @modelo-selected="obterModeloRoteiro"
      @reset-modelo="handleResetModelo"
    />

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
      v-if="roteiroProposicao.isVisivel && !processando"
      class="mt-4"
    >
      <PlaceholdersInfo :placeholders="proposicaoPlaceholders" />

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

        <!-- Other procedimentals slots -->
      </RoteiroProposicaoForm>
    </div>
  </div>
</template>
