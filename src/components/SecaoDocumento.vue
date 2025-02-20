<script setup lang="ts">
import {defineModel, ref, watch, onMounted, onBeforeUnmount} from 'vue';
import {BFormCheckbox, BFormGroup} from 'bootstrap-vue-next';
import {TextoVotacao} from '@/core/textoPadraoEnum';
import JumpToSlideIcon from '@/components/JumpToSlideIcon.vue';
import {SecaoRoteiro} from '@/core/secaoRoteiro';
import EstilizadorTexto from '@/utils/EstilizadorTexto.vue';
import { nextTick } from "vue";
import { useMenuControlStore } from "@/stores/useMenuControlStore";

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

const secaoRoteiro = defineModel<SecaoRoteiro>({required: true, default: () => ({ valor: '' })});
const disabled = ref(props.emEdicao);
const maxCaracteres = 10000;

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
    showEditinMenu();
  }
};

const menuControlStore = useMenuControlStore();

const showEditinMenu = (): void => {
  cleanEditinMenu();
  menuControlStore.emitirCampoEditado(props.ancora);
};

const cleanEditinMenu = (): void => {
  document.querySelectorAll(".pencil-icon").forEach((icon) => icon.classList.add("d-none"));
  document.querySelectorAll(".container-menu").forEach((header) => header.classList.remove("border-editing"));
};


const scrollToElement = async (id: string): Promise<void> => {

  let element = document.querySelector(`[menu-id='${id}']`);
  const idfull = props.ancora.split('@')[1];
  const menuId = `${idfull}`;

  menuControlStore.setCollapseState(menuId, false);

  await nextTick();

  element = document.querySelector(`[menu-id='${id}']`);

  if (element) {
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  }
};


const caracteresRestantes = ref(maxCaracteres);

watch(
  () => secaoRoteiro.value.valor,
  (novoValor) => {
    if (novoValor.length > maxCaracteres) {
      secaoRoteiro.value.valor = novoValor.slice(0, maxCaracteres);
    }
    caracteresRestantes.value = maxCaracteres - secaoRoteiro.value.valor.length;
  },
  { immediate: true }
);

const isFocused = ref(false);

const handleFocus = (): void => {
  isFocused.value = true;
};

const handleBlur = (): void => {
  isFocused.value = false;
};

const atualizarCaracteresRestantes = (): void => {
  caracteresRestantes.value = maxCaracteres - (secaoRoteiro.value?.valor?.length || 0);
};

const textareaRef = ref<HTMLElement | null>(null);

const handleClickOutside = (event: MouseEvent): void => {
  if (event.target && !(event.target as Element).closest('.textarea-container') && isFocused.value) {
    cleanEditinMenu();
    isFocused.value = false;
  }
};

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside);
});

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
          @keyup="() => { emit('keyup'); atualizarCaracteresRestantes(); }"
          @blur="emit('blur')"
          @click="scrollToMenuId()"
        />
        <div class="textarea-container">
          <BFormTextarea
            :id="props.id"
            ref="textareaRef"
            v-model="secaoRoteiro.valor"
            :disabled="disabled"
            :rows="row"
            :placeholder="props.placeholder"
            :maxlength="maxCaracteres"
            :class="{'border-danger': caracteresRestantes < 1}"
            @keyup="() => { emit('keyup'); atualizarCaracteresRestantes(); }"
            @blur="() => { emit('blur'); handleBlur(); }"
            @focus="handleFocus"
            @click="scrollToMenuId()"
          />
        </div>

        <div 
          v-if="!esconderTextArea && !estiloEditavel" 
          class="d-flex justify-content-between mt-1"
        >
          <div 
            v-if="msgEdicao"
            class="text-danger" 
          >
            {{ msgEdicao }}
          </div>
          <small
            :class="{
              'text-muted': isFocused && caracteresRestantes >= 1, 
              'text-danger': caracteresRestantes < 1,
              'text-end': true
            }"
            class="ms-auto"
          >
            {{ caracteresRestantes < 1 
              ? 'Limite máximo de ' + maxCaracteres + ' caracteres foi atingido!' 
              : `${caracteresRestantes} caracteres restantes` 
            }}
          </small>
        </div>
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

.text-muted {
  transition: color 0.3s ease;
}

.text-danger {
  color: #dc3545;
}

.textarea-container {
  position: relative;
  display: inline-block;
  width: 100%;
}

</style>
