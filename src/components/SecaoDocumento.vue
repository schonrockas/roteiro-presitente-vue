<script setup lang="ts">
import EstilizadorTexto from '@/components/EstilizadorTexto.vue';
import JumpToSlideIcon from '@/components/JumpToSlideIcon.vue';
import { SecaoRoteiro } from '@/core/secaoRoteiro';
import { TextoVotacao } from '@/core/textoPadraoEnum';
import { useMenuControlStore } from '@/stores/useMenuControlStore';
import { BFormCheckbox, BFormGroup } from 'bootstrap-vue-next';
import { defineModel, nextTick, ref, watch } from 'vue';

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
  isLoading?: boolean;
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
  estiloEditavel: true,
  isLoading: false,
});

const emit = defineEmits([
  'keyup',
  'blur',
  'apresentarSecao',
  'removerSecao',
  'click-outside',
]);

const secaoRoteiro = defineModel<SecaoRoteiro>({
  required: true,
  default: () => ({valor: ''}),
});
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
const textoOriginal = ref(''); // Armazena o texto original/padrão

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
  if (mostrarVotacao.value) {
    // Quando marcar o checkbox "Votação", salvar o texto atual e carregar o texto nominal
    if (!textoOriginal.value) {
      textoOriginal.value = secaoRoteiro.value?.valor || '';
    }
    secaoRoteiro.value.valor = TextoVotacao.Nominal; // Carrega diretamente o texto nominal
  } else {
    // Quando desmarcar o checkbox "Votação", restaurar o texto original
    secaoRoteiro.value.valor = textoOriginal.value;
    textoOriginal.value = ''; // Limpa o backup
  }

  emit('keyup', secaoRoteiro.value.valor);
};

const scrollToMenuId = (): void => {
  if (props.id) {
    openCollapseMenu(props.id);
    scrollToElement(props.id);
    showEditinMenu(props.id);
  }
};

const menuControlStore = useMenuControlStore();

const showEditinMenu = (id: string | null): void => {
  menuControlStore.setShowEditingIcon(id, true);
};

const scrollToElement = async (id: string): Promise<void> => {
  await nextTick();

  let element = document.querySelector(`[menu-id='${id}']`);

  if (element) {
    element.scrollIntoView({behavior: "smooth" , block: "center" , inline: "nearest"});
  }
};

const openCollapseMenu = (id: string): void => {
  menuControlStore.openCollapseMenu(id);
};

const stripHtmlTags = (html: string): string => {
  return html.replace(/<[^>]*>/g, '');
};

const caracteresRestantes = ref(maxCaracteres);

watch(
  () => secaoRoteiro.value.valor,
  (novoValor) => {
    const textoSemTags = stripHtmlTags(novoValor);
    if (textoSemTags.length > maxCaracteres) {
      secaoRoteiro.value.valor = novoValor.slice(0, maxCaracteres);
    }
    caracteresRestantes.value = maxCaracteres - textoSemTags.length;
  },
  {immediate: true}
);

const isFocused = ref(false);

const handleFocus = (): void => {
  isFocused.value = true;
};

const handleBlur = (): void => {
  isFocused.value = false;
  showEditinMenu(null);
};

const atualizarCaracteresRestantes = (): void => {
  caracteresRestantes.value =
    maxCaracteres - (secaoRoteiro.value?.valor?.length || 0);
};

const textAreaRef = ref(null);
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

      <!-- Loading Spinner -->
      <div
        v-if="props.isLoading"
        class="text-center my-3"
      >
        <BSpinner
          label="Carregando..."
          type="border"
          variant="success"
        />
      </div>

      <!-- Content area - only show if not loading -->
      <BFormGroup
        v-if="!props.isLoading"
        :label-for="props.id"
        :state="!emEdicao"
        class="mb-0"
      >
        <EstilizadorTexto
          v-if="estiloEditavel && !esconderTextArea"
          :id="props.id"
          ref="textAreaRef"
          v-model="secaoRoteiro.valor"
          :disabled="disabled"
          :rows="row"
          :class="{'border-danger': caracteresRestantes < 1}"
          :placeholder="props.placeholder"
          @keyup="
            () => {
              emit('keyup');
              atualizarCaracteresRestantes();
            }
          "
          @blur="
            () => {
              emit('blur');
              handleBlur();
            }
          "
          @focus="handleFocus"
          @click="scrollToMenuId(); handleFocus()"
        />

        <BFormTextarea
          v-if="!esconderTextArea && !estiloEditavel"
          :id="props.id"
          ref="textAreaRef"
          v-model="secaoRoteiro.valor"
          :disabled="disabled"
          :rows="row"
          :placeholder="props.placeholder"
          :maxlength="maxCaracteres"
          :class="{'border-danger': caracteresRestantes < 1}"
          @keyup="
            () => {
              emit('keyup');
              atualizarCaracteresRestantes();
            }
          "
          @blur="
            () => {
              emit('blur');
              handleBlur();
            }
          "
          @focus="handleFocus"
          @click="scrollToMenuId(); handleFocus()"
        />

        <div class="d-flex justify-content-between mt-1">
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
              'text-end': true,
            }"
            class="ms-auto"
            :style="{ visibility: isFocused ? 'visible' : 'hidden' }"
          >
            {{
              caracteresRestantes < 1
                ? 'Limite máximo de ' +
                  maxCaracteres +
                  ' caracteres foi atingido!'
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

.spinner-border {
  width: 3rem;
  height: 3rem;
}
</style>
