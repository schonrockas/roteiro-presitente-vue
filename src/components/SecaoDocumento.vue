<script setup lang="ts">
import {defineModel, ref, watch} from 'vue';
import {BFormCheckbox, BFormGroup} from 'bootstrap-vue-next';
import {TextoVotacao} from '@/core/textoPadraoEnum';
import JumpToSlideIcon from '@/components/JumpToSlideIcon.vue';
import {SecaoRoteiro} from '@/core/secaoRoteiro';
import EstilizadorTexto from '@/components/EstilizadorTexto.vue';
import {nextTick} from 'vue';
import {useMenuControlStore} from '@/stores/useMenuControlStore';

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
    element.scrollIntoView({behavior: 'smooth', block: 'center', inline: 'nearest'});
  }
};

const openCollapseMenu = (id: string): void => {
  const niveis = id.split('@');

  let concatenated = niveis[niveis.length - 1];

  menuControlStore.searchCollapseState(concatenated, false);

  for (let i = niveis.length - 2; i >= 0; i--) {
    concatenated = `${niveis[i]}@${concatenated}`;
    menuControlStore.searchCollapseState(concatenated, false);
  }
};

const stripHtmlTags = (html: string | undefined): string => {
  if (!html) return ''; // Retorna uma string vazia se o valor for undefined ou null
  return html.replace(/<[^>]*>/g, '');
};

const caracteresRestantes = ref(maxCaracteres);

watch(
  () => secaoRoteiro.value.valor,
  (novoValor) => {
    const textoSemTags = stripHtmlTags(novoValor);
    if (textoSemTags.length > maxCaracteres) {
      secaoRoteiro.value.valor = textoSemTags.slice(0, maxCaracteres); // Corrigir para truncar corretamente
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
  const textoSemTags = stripHtmlTags(secaoRoteiro.value?.valor || '');
  caracteresRestantes.value = maxCaracteres - textoSemTags.length; // Garante cálculo correto
};

const handleInput = (event: Event): void => {
  const target = event.target as HTMLTextAreaElement;
  let textoSemTags = stripHtmlTags(target.value);

  if (textoSemTags.length > maxCaracteres) {
    textoSemTags = textoSemTags.slice(0, maxCaracteres);
    target.value = textoSemTags; // Atualiza o campo imediatamente
  }

  secaoRoteiro.value.valor = textoSemTags; // Garante sincronização
  atualizarCaracteresRestantes();
};

const handlePaste = (event: ClipboardEvent): void => {
  event.preventDefault(); // Impede colagem padrão (inclusive HTML)

  const clipboardData = event.clipboardData;
  const pastedText = clipboardData?.getData('text/plain') || ''; // Força texto puro
  const textoAtual = stripHtmlTags(secaoRoteiro.value?.valor || '');
  const textoSemTags = pastedText; // já é texto puro

  const totalCaracteres = textoAtual.length + textoSemTags.length;

  let textoPermitido = textoSemTags;

  if (totalCaracteres > maxCaracteres) {
    const caracteresPermitidos = maxCaracteres - textoAtual.length;
    textoPermitido = textoSemTags.slice(0, caracteresPermitidos);
  }

  secaoRoteiro.value.valor = textoAtual + textoPermitido;
  atualizarCaracteresRestantes();
};


const textAreaRef = ref(null);

const handleKeydown = (event: KeyboardEvent): void => {
  const textoSemTags = stripHtmlTags(secaoRoteiro.value?.valor || '');
  const teclasPermitidas = [
    'Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
    'Control', 'Meta', 'Shift', 'Tab', 'Enter',
  ];

  if (
    textoSemTags.length >= maxCaracteres &&
    !teclasPermitidas.includes(event.key)
  ) {
    event.preventDefault(); // Impede digitação extra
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
          @input="handleInput"
          @paste="handlePaste"
          @blur="handleBlur"
          @focus="handleFocus"
          @click="scrollToMenuId(); handleFocus()"
          @keydown="handleKeydown"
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
          @input="handleInput"
          @blur="handleBlur"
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
              'text-muted': caracteresRestantes >= 1,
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
