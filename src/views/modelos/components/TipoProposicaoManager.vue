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
  (e: 'update:modelValue', value: string | null): void;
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
  if (!props.perfilAtivo) {
    msg.showError('Erro ao obter perfil do usuário.');
    return;
  }
  try {
    salvandoTipoModelo.value = true;
    await axios.post(
      `/v1/modelo/orgao/${props.perfilAtivo}/tipoModeloRoteiro`,
      tipoModelo.value
    );
    await atualizarTiposModelo();
    showFormTipoModelo.value = false;
    msg.showSuccess('Tipo modelo de proposição salvo com sucesso');
    updateModel(
      tipoModeloOptions.value.find(
        (option) => option.text === tipoModelo.value.sigla
      )?.value || null
    );
    tipoModelo.value = {sigla: '', descricao: ''};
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

const updateModel = (newValue: string | null): void => {
  emit('update:modelValue', newValue);
  if (newValue) {
    emit('modeloSelected');
  }
};
</script>

<template>
  <div class="tipo-modelo-manager">
    <div class="row align-items-end mb-2">
      <div class="col-md-4">
        <BFormGroup
          id="tipo-modelo-group"
          label="Tipo Proposição:"
          class="mb-0"
        >
          <TiposModelosSelect
            :model-value="modelValue"
            :opcoes-tipo-modelo="tipoModeloOptions"
            @update:model-value="updateModel"
          />
        </BFormGroup>
      </div>
      <div class="col-auto d-flex align-items-center">
        <BButton
          id="salvarTipoBtn"
          variant="outline-success"
          size="md"
          :disabled="salvandoTipoModelo"
          title="Cadastrar tipo de modelo"
          class="d-flex align-items-center justify-content-center"
          style="min-width: 42px; height: 46px"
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
          variant="outline-danger"
          size="md"
          :disabled="salvandoTipoModelo"
          title="Deletar modelo selecionado"
          class="d-flex align-items-center justify-content-center ms-2"
          style="min-width: 42px; height: 46px"
          @click="deletarTipoSelecionado"
        >
          <font-awesome-icon :icon="['fas', 'trash-can']" />
        </BButton>
      </div>
    </div>
    <div
      v-if="showFormTipoModelo"
      class="row mt-3"
    >
      <div class="col-md-3">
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
      <div class="col-md-6">
        <BFormGroup
          id="descricao-group"
          description="Descrição do tipo (opcional)"
          label="Descrição"
          label-for="descricao"
        >
          <div class="d-flex">
            <BFormInput
              id="descricao"
              v-model="tipoModelo.descricao"
              type="text"
              class="form-control"
            />
            <BButton
              variant="success"
              title="Salvar tipo de modelo"
              :disabled="salvandoTipoModelo"
              class="ms-2 flex-shrink-0"
              style="height: 38px"
              @click="salvarTipoModelo"
            >
              <font-awesome-icon
                :icon="['fas', 'save']"
                class="me-1"
              />
              Salvar
            </BButton>
          </div>
        </BFormGroup>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Make sure buttons and select are the same height */
:deep(.form-select),
:deep(.b-form-select),
.btn-md {
  height: 46px;
}

/* Make the form input and save button the same height */
.form-control,
.btn-success {
  height: 38px;
}

/* Add smooth transitions for button hover states */
.btn {
  transition: all 0.2s ease-in-out;
}

/* Use outline buttons for a cleaner look */
.btn-outline-success:hover,
.btn-outline-danger:hover {
  transform: translateY(-2px);
}

/* Ensure consistent width of the select box */
:deep(.tipo-modelo-manager .form-select) {
  width: 100%;
}
</style>
