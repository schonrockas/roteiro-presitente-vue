<script setup lang="ts">
import {computed, ref} from 'vue';
import {
  BButton,
  BFormGroup,
  BFormInput,
  useModalController,
} from 'bootstrap-vue-next';
import {useCustomToast} from '@/utils/messageToast';
import axios, {tratarErroPadrao} from '@/plugins/axios';
import {useTipoModeloOptions} from '@/composables/useTipoModeloOptions';
import {SelectOption} from '@/components/AutocompleteAsync.vue';
import TiposModelosSelect from './TiposModelosSelect.vue';

export interface TipoModelo {
  sigla: string;
  descricao: string;
}

const props = defineProps<{
  modelValue: SelectOption | null;
  perfilAtivo: number | undefined;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: SelectOption | null): void;
  (e: 'modeloSelected'): void;
  (e: 'resetModelo'): void;
}>();

const {tipoModeloOptions, atualizarTiposModelo} = useTipoModeloOptions();
const {confirm} = useModalController();
const msg = useCustomToast();

const tipoModelo = ref<TipoModelo>({sigla: '', descricao: ''});
const showFormTipoModelo = ref(false);
const salvandoTipoModelo = ref(false);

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
    if (deveDeletar && props.modelValue) {
      salvandoTipoModelo.value = true;
      await axios.delete(
        `/v1/modelo/orgao/tipoModeloRoteiro/${props.modelValue}`
      );
      await atualizarTiposModelo();
      emit('update:modelValue', null);
      emit('resetModelo');
      msg.showSuccess('Tipo modelo deletado com sucesso.');
    }
  } catch (e) {
    msg.showError(tratarErroPadrao(e));
  } finally {
    salvandoTipoModelo.value = false;
  }
};

const updateModel = (newValue: SelectOption | null): void => {
  emit('update:modelValue', newValue);
  if (newValue) {
    emit('modeloSelected');
  }
};
</script>

<template>
  <div class="tipo-modelo-manager">
    <div class="row mt-4">
      <div class="col-4">
        <BFormGroup
          id="tipo-modelo-group"
          label="Tipo Proposição:"
        >
          <TiposModelosSelect
            :model-value="modelValue"
            :opcoes-tipo-modelo="tipoModeloOptions"
            @update:model-value="updateModel"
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
          v-if="modelValue"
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
</template>
