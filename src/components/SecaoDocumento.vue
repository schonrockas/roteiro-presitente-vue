<script setup lang="ts">
import {computed, defineModel, ref, watch} from 'vue';
import {BFormCheckbox, BFormGroup, BFormTextarea} from 'bootstrap-vue-next';
import {TextoVotacao} from '@/core/textoPadraoEnum';
import JumpToSlideIcon from '@/components/JumpToSlideIcon.vue';
import {useEstadoEdicaoSimultanea} from '@/composables/useEstadoEdicaoSimultanea';
import {SecaoRoteiro} from '@/core/secaoRoteiro';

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
});

const {estadoSecoesRoteiro} = useEstadoEdicaoSimultanea();
const emit = defineEmits(['keyup', 'blur', 'apresentarSecao', 'removerSecao']);

const secaoRoteiro = defineModel<SecaoRoteiro>({required: true});
const disabled = ref(false);

watch(
  () => props.emEdicao,
  (novoValor) => {
    disabled.value = novoValor;
  }
);

const removerSecao = () => {
  emit('removerSecao', props.id);
};

const mostrarVotacao = ref(false);

const scrollToMenuId = () => {
  if (props.ancora) {
    scrollToElement(props.ancora);
  }
};

const scrollToElement = (id: string) => {
  const element = document.querySelector(`[menu-id='${id}']`);
  if (element) {
    element.scrollIntoView({behavior: 'smooth'});
  }
};

const toggleText = () => {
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

const textoPadrao = () => {
  if (!secaoRoteiro.value.valor || secaoRoteiro.value.valor === '') {
    secaoRoteiro.value.valor = TextoVotacao.Simbolica;
  }
  emit('keyup', secaoRoteiro.value.valor);
};
</script>

<template>
  <div
    class="row mt-3"
    :class="{'screen-sharing-div': isApresentando}"
    :id="id"
  >
    <div class="col-xs-12 col-md-12">
      <div class="d-flex align-items-center">
        <InputEditavel
          v-model="secaoRoteiro.titulo"
          textClass="h5"
          @keyup="emit('keyup')"
          :disabled="!props.tituloEditavel"
        />
        <div class="icon-apresentacao">
          <JumpToSlideIcon
            :isApresentando="props.isApresentando"
            @apresentarSecao="() => emit('apresentarSecao')"
          />
        </div>
        <template v-if="isVotacao">
          <div class="vertical-separator"></div>
          <div
            class="me-5"
            v-if="isVotacao"
          >
            <BFormCheckbox
              v-model="mostrarVotacao"
              @change="textoPadrao"
            >
              Votação
            </BFormCheckbox>

            <BFormCheckbox
              class="ms-6"
              v-if="mostrarVotacao"
              @change="toggleText()"
              switch
            >
              {{
                secaoRoteiro.valor === TextoVotacao.Nominal
                  ? 'Nominal'
                  : 'Simbólica'
              }}
            </BFormCheckbox>
          </div>
          <button
            @click="removerSecao"
            class="btn btn-danger btn-sm ms-2"
            title="Remover Seção"
            v-if="!isApresentando && props.isAvulsa"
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
        <BFormTextarea
          v-if="!esconderTextArea"
          :id="props.id"
          v-model="secaoRoteiro.valor"
          :disabled="disabled"
          :rows="row"
          :placeholder="props.placeholder"
          @keyup="emit('keyup')"
          @blur="emit('blur')"
          @click="scrollToMenuId()"
        />
        <slot name="conteudoSecao"></slot>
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
