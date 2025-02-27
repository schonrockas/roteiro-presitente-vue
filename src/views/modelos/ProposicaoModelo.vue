<script setup lang="ts">
import {useTipoModeloOptions} from '@/composables/useTipoModeloOptions';
import {computed, ref, watch} from 'vue';
import axios, {tratarErroPadrao} from '@/plugins/axios';
import {
  BButton,
  BFormGroup,
  BFormInput,
  BTooltip,
  useModalController,
} from 'bootstrap-vue-next';
import {useCustomToast} from '@/utils/messageToast';
import {proposicaoPlaceholders} from './domain/ProposicaoPlaceholders';
import {SelectOption} from '@/components/AutocompleteAsync.vue';
import {RoteiroProposicao} from '../ordemDia/types/Proposicao';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {storeToRefs} from 'pinia';
import RoteiroProposicaoForm from '@/views/ordemDia/RoteiroProposicaoForm.vue';
import PlaceholdersTable from './PlaceholdersTable.vue';
import TiposModelosSelect from './TiposModelosSelect.vue';

export type TipoModelo = {
  sigla: string;
  descricao: string;
};

const roteiroProposicao = defineModel<RoteiroProposicao>({required: true});

const {tipoModeloOptions, atualizarTiposModelo} = useTipoModeloOptions();
const {confirm} = useModalController();
const msg = useCustomToast();
const {usuarioLogado} = storeToRefs(useUsuarioStore());

const tipoModelo = ref<TipoModelo>({sigla: '', descricao: ''});
const showFormTipoModelo = ref(false);
const salvandoTipoModelo = ref(false);
const tipoProposicaoSelecionada = ref<SelectOption | null>(null);
const processando = ref(false);

const validacaoSigla = computed(
  () => tipoModelo.value.sigla.length > 0 && tipoModelo.value.sigla.length <= 10
);

const validacaoDescricao = computed(
  () => tipoModelo.value.descricao.length <= 50
);

const feedbackSigla = computed(() => {
  if (tipoModelo.value.sigla.length === 0) {
    return 'Sigla é obrigatória';
  }
  if (tipoModelo.value.sigla.length > 10) {
    return 'Sigla deve ter no máximo 10 caracteres';
  }
  return '';
});

export interface ProposicaoModeloEmits {
  (event: 'resetModelo', payload: void): void;
}

const emit = defineEmits<ProposicaoModeloEmits>();

const salvarTipoModelo = async (): Promise<void> => {
  if (!validacaoSigla.value || !validacaoDescricao.value) {
    msg.showError('Verifique os campos obrigatórios.');
    return;
  }
  try {
    salvandoTipoModelo.value = true;
    await axios.post(`/v1/modelo/orgao/tipoModeloRoteiro`, tipoModelo.value);
    await atualizarTiposModelo();
    tipoModelo.value = {sigla: '', descricao: ''};
    showFormTipoModelo.value = false;
  } catch (e) {
    msg.showError(tratarErroPadrao(e));
  } finally {
    salvandoTipoModelo.value = false;
  }
};

const deletarTipoSelecionado = async (): Promise<void> => {
  try {
    const deveDeletar = await confirm?.({
      props: {
        title: 'Deletar tipo de modelo',
        body: 'Tem certeza que deseja deletar o tipo de modelo selecionado?',
      },
    });
    if (deveDeletar) {
      salvandoTipoModelo.value = true;
      await axios.delete(
        `/v1/modelo/orgao/tipoModeloRoteiro/${tipoProposicaoSelecionada.value}`
      );
      await atualizarTiposModelo();
      tipoProposicaoSelecionada.value = null;
      emit('resetModelo');
      msg.showSuccess('Tipo modelo deletado com sucesso.');
    }
  } catch (e) {
    msg.showError(tratarErroPadrao(e));
  } finally {
    salvandoTipoModelo.value = false;
  }
};

const obterModeloRoteiro = async (): Promise<void> => {
  try {
    processando.value = true;
    const {data} = await axios.get<RoteiroProposicao>(
      `/v1/modelo/orgao/${usuarioLogado.value?.getPerfilAtivo()}/tipoProposicao/${tipoProposicaoSelecionada.value}`
    );
    Object.assign(roteiroProposicao.value, data);
  } catch (error) {
    msg.showError(tratarErroPadrao(error));
  } finally {
    processando.value = false;
  }
};
const salvarModelo = async (): Promise<void> => {
  try {
    processando.value = true;
    await axios.post(
      `/v1/modelo/orgao/${usuarioLogado.value?.getPerfilAtivo()}/tipoProposicao/${tipoProposicaoSelecionada.value}`,
      roteiroProposicao.value
    );
    msg.showSuccess('Modelo salvo com sucesso.');
  } catch (e) {
    msg.showError(tratarErroPadrao(e));
  } finally {
    processando.value = false;
  }
};

defineExpose({
  salvarModelo,
});

watch(
  () => usuarioLogado.value?.getPerfilAtivo(),
  () => {
    if (tipoProposicaoSelecionada.value) {
      obterModeloRoteiro();
    }
  }
);
</script>

<template>
  <div>
    <div class="mt-2">
      <div class="row mt-4">
        <div class="col-4">
          <BFormGroup
            id="tipo-modelo-group"
            label="Tipo Proposição:"
          >
            <TiposModelosSelect
              ref="modelosSelect"
              v-model="tipoProposicaoSelecionada"
              :opcoes-tipo-modelo="tipoModeloOptions"
              @change="obterModeloRoteiro"
            />
          </BFormGroup>
        </div>
        <div class="col-4 mt-4 py-1">
          <BButton
            id="salvarTipoBtn"
            variant="success"
            :disabled="salvandoTipoModelo"
            title="Cadastrar tipo de modelo"
            @click="() => (showFormTipoModelo = !showFormTipoModelo)"
          >
            <font-awesome-icon
              v-if="!showFormTipoModelo"
              :icon="['fas', 'plus']"
            />
            <font-awesome-icon
              v-else
              :icon="['fas', 'minus']"
            />
          </BButton>
          <BButton
            v-if="tipoProposicaoSelecionada"
            id="removeTipoBtn"
            class="ml-2"
            variant="danger"
            :disabled="salvandoTipoModelo"
            title="Deletar modelo selecionado"
            @click="deletarTipoSelecionado"
          >
            <font-awesome-icon :icon="['fas', 'trash-can']" />
          </BButton>
        </div>
      </div>
      <div
        v-if="showFormTipoModelo"
        class="row mt-2"
      >
        <div class="col-2">
          <BFormGroup
            id="sigla-group"
            description="Sigla do tipo de modelo"
            label="Sigla"
            label-for="sigla"
            :invalid-feedback="feedbackSigla"
            :state="validacaoSigla"
          >
            <BFormInput
              id="sigla"
              v-model="tipoModelo.sigla"
              type="text"
              class="form-control"
              :state="validacaoSigla"
            />
          </BFormGroup>
        </div>
        <div class="col-2">
          <BFormGroup
            id="descricao-group"
            description="Descrição do tipo (opcional)"
            label="Descrição"
            label-for="descricao"
          >
            <BFormInput
              id="descricao"
              v-model="tipoModelo.descricao"
              type="text"
              class="form-control"
            />
          </BFormGroup>
        </div>
        <div class="col-2 mt-4 p-2">
          <BButton
            variant="success"
            title="Salvar tipo de modelo"
            :disabled="salvandoTipoModelo"
            @click="salvarTipoModelo"
          >
            Salvar
          </BButton>
        </div>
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
      v-if="roteiroProposicao.isVisivel && !processando"
      class="mt-4"
    >
      <div class="row">
        <div class="col-4">
          <font-awesome-icon
            id="tooltip-icon"
            :icon="['fas', 'circle-question']"
          />
          <BTooltip
            show
            target="tooltip-icon"
            placement="right"
          >
            <template #title>
              <div>
                <p>
                  Pra que as informações das proposições sejam substituídas
                  dinamicamente os seguintes placeholders devem ser utilizados:
                </p>
              </div>
            </template>
          </BTooltip>
        </div>
      </div>
      <div class="row">
        <div class="col-4">
          <PlaceholdersTable :placeholder="proposicaoPlaceholders" />
        </div>
      </div>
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
    </div>
  </div>
</template>

<style scoped></style>
