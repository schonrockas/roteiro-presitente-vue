<script setup lang="ts">
import {defineModel, ref, watch} from 'vue';
import {BFormCheckbox, BFormGroup} from 'bootstrap-vue-next';
import {TextoVotacao} from '@/core/textoPadraoEnum';
import JumpToSlideIcon from '@/components/JumpToSlideIcon.vue';
import {SecaoRoteiro} from '@/core/secaoRoteiro';
import EstilizadorTexto from '@/utils/EstilizadorTexto.vue';

export interface SecaoDocumentoProps {
  id: string;
  placeholder?: string;
  row?: number;
  esconderTextArea?: boolean;
  emEdicao?: boolean;
  msgEdicao?: string;
  isApresentando?: boolean;
  ancora?: string;
  isVotacao?: boolean;
  isAvulsa?: boolean;
  tituloEditavel?: boolean;
  estiloEditavel?: boolean;
}

const props = withDefaults(defineProps<SecaoDocumentoProps>(), {
  placeholder: `Edição da seção do documento`,
  row: 4,
  esconderTextArea: false,
  isApresentando: false,
  ancora: '',
  isVotacao: false,
  isAvulsa: false,
  tituloEditavel: false,
  msgEdicao: '',
  estiloEditavel: false,
});

const emit = defineEmits(['keyup', 'blur', 'apresentarSecao', 'removerSecao']);

const secaoRoteiro = defineModel<SecaoRoteiro>({required: true});
const disabled = ref(props.emEdicao);

watch(
  () => props.emEdicao,
  (novoValor) => {
    disabled.value = novoValor;
  }
);

const removerSecao = (): void => {
  emit('removerSecao', props.id);
};

const mostrarVotacao = ref(false);

const toggleText = (): void => {
  if (!secaoRoteiro.value?.valor || secaoRoteiro.value?.valor === '') {
    secaoRoteiro.value.valor = TextoVotacao.Simbolica;
  } else {
    secaoRoteiro.value.valor =
      secaoRoteiro.value.valor === TextoVotacao.Nominal
        ? TextoVotacao.Simbolica
        : TextoVotacao.Nominal;
  }

  emit('keyup', secaoRoteiro.value.valor);
};

const textoPadrao = (): void => {
  if (!secaoRoteiro.value.valor || secaoRoteiro.value.valor === '') {
    secaoRoteiro.value.valor = TextoVotacao.Simbolica;
  }
  emit('keyup', secaoRoteiro.value.valor);
};

const scrollToMenuId = (): void => {
  if (props.ancora) {
    scrollToElement(props.ancora);
  }
};

const scrollToElement = (id: string): void => {
  const element = document.querySelector(`[menu-id='${id}']`);
  if (element) {
    element.scrollIntoView({behavior: 'smooth'});
  }
};
</script>

<template>
  <div
    :id="id"
    class="row mt-3"
    :class="{'screen-sharing-div': isApresentando}"
  >
    <div class="col-xs-12 col-md-12">
      <div class="d-flex align-items-center">
        <InputEditavel
          v-model="secaoRoteiro.titulo"
          text-class="h5"
          :disabled="!props.tituloEditavel"
          @keyup="emit('keyup')"
        />
        <div class="icon-apresentacao">
          <JumpToSlideIcon
            :is-apresentando="props.isApresentando"
            @apresentar-secao="() => emit('apresentarSecao')"
          />
        </div>
        <template v-if="isVotacao">
          <div class="vertical-separator" />
          <div
            v-if="isVotacao"
            class="me-5"
          >
            <BFormCheckbox
              v-model="mostrarVotacao"
              @change="textoPadrao"
            >
              Votação
            </BFormCheckbox>
          </div>
          <div class="me-5">
            <BFormCheckbox
              v-if="mostrarVotacao"
              class="ms-6"
              switch
              @change="toggleText()"
            >
              {{
                secaoRoteiro.valor === TextoVotacao.Nominal
                  ? 'Nominal'
                  : 'Simbólica'
              }}
            </BFormCheckbox>
          </div>
          <button
            v-if="!isApresentando && props.isAvulsa"
            class="btn btn-danger btn-sm ms-2"
            title="Remover Seção"
            @click="removerSecao"
          >
            <font-awesome-icon icon="fa-trash-can" />
          </button>
        </template>
      </div>
      <font-awesome-icon
        v-if="isApresentando"
        :icon="['fa', 'desktop']"
        class="screen-sharing-icon efeito-pulse"
      />
      <BFormGroup
        :label-for="props.id"
        :invalid-feedback="msgEdicao"
        :state="!emEdicao"
        class="mb-0"
      >
        <EstilizadorTexto
          v-if="estiloEditavel"
          :id="props.id"
          v-model="secaoRoteiro.valor"
          :disabled="disabled"
          :rows="row"
          :placeholder="props.placeholder"
          @keyup="emit('keyup')"
          @blur="emit('blur')"
          @click="scrollToMenuId()"
        />
        <BFormTextarea
          v-if="!esconderTextArea && !estiloEditavel"
          :id="props.id"
          v-model="secaoRoteiro.valor"
          :disabled="disabled"
          :rows="row"
          :placeholder="props.placeholder"
          @keyup="emit('keyup')"
          @blur="emit('blur')"
          @click="scrollToMenuId()"
        />

        <slot name="conteudoSecao" />
      </BFormGroup>
    </div>
  </div>
</template>

<style scoped>
.icon-apresentacao {
  margin-left: 10px;
  margin-right: 15px;
}

.vertical-separator {
  width: 1px;
  height: 20px;
  background-color: #ccc;
  margin-right: 10px;
}
</style>
