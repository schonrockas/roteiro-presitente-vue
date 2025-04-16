<script setup lang="ts">
import {ref, watch} from 'vue';
import SaveIcon from 'vue-material-design-icons/ContentSave.vue';
import ReloadIcon from 'vue-material-design-icons/Reload.vue';
import ShareIcon from 'vue-material-design-icons/ShareVariant.vue';
import CopyIcon from 'vue-material-design-icons/ContentCopy.vue';
import CloseIcon from 'vue-material-design-icons/Close.vue';
import PdfIcon from 'vue-material-design-icons/FilePdfBox.vue';
import 'vue-pdf-embed/dist/styles/annotationLayer.css';
import 'vue-pdf-embed/dist/styles/textLayer.css';
import {generatePDF} from '../views/pdf/gerarPdf';
import RoteiroPresidente from '@/views/roteiro/domain/roteiro';
import {useHandleApresentacao} from '@/composables/useHandleApresentacao';

export interface MenuRoteiroProps {
  processando?: boolean;
  roteiroEmEdicao: RoteiroPresidente;
}

const props = withDefaults(defineProps<MenuRoteiroProps>(), {
  processando: false,
});

const onGeneratePDF = (): void => {
  generatePDF(props.roteiroEmEdicao);
};

const emit = defineEmits([
  'salvar',
  'gerarPdf',
  'atualizarOrdemDia',
  'atualizarOradores',
]);

const mostrarLinkCompartilhar = ref(false);
const copiado = ref(false);

const linkApresentacao = ref('');

const abrirLinkEmNovaAba = (): void => {
  window.open(linkApresentacao.value, '_blank');
};

const abrirCampoCompartilhar = (): void => {
  linkApresentacao.value = `${window.location.origin}/apresentacao/${props.roteiroEmEdicao.codRoteiroPresidente}`;
  mostrarLinkCompartilhar.value = !mostrarLinkCompartilhar.value;
  abrirLinkEmNovaAba();
};

const copiarLink = (): void => {
  navigator.clipboard
    .writeText(linkApresentacao.value)
    .then(() => {
      copiado.value = true;
      setTimeout(() => {
        copiado.value = false;
        mostrarLinkCompartilhar.value = false;
      }, 5000);
    })
    .catch((err) => {
      console.error('Erro ao copiar o link: ', err);
    });
};
const fecharCampoCompartilhar = (): void => {
  mostrarLinkCompartilhar.value = false;
};

const {isApresentando, slidesEmApresentacao, proximoSlide, voltarSlide} =
  useHandleApresentacao(props.roteiroEmEdicao);

// Função para lidar com eventos de teclado
const handleKeyDown = (event: KeyboardEvent): void => {
  if (!isApresentando.value || !slidesEmApresentacao) return; // Só funciona se estiver apresentando

  if (event.key === 'ArrowLeft') {
    voltarSlide();
  } else if (event.key === 'ArrowRight') {
    proximoSlide();
  }
};

watch(isApresentando, (newVal) => {
  if (newVal) {
    window.addEventListener('keydown', handleKeyDown);
  } else {
    window.removeEventListener('keydown', handleKeyDown);
  }
});
</script>

<template>
  <div class="menu-rodape">
    <div
      v-if="slidesEmApresentacao && isApresentando"
      class="slide-indicator"
    >
      <div class="slide-indicator-content">
        <!-- Botão Voltar Slide -->
        <button
          class="slide-nav-button"
          title="Slide Anterior (Seta Esquerda)"
          @click="voltarSlide"
        >
          <font-awesome-icon
            :icon="['fas', 'chevron-left']"
            size="sm"
          />
        </button>

        <div class="slide-indicator-dot" />
        <span>
          Slide {{ slidesEmApresentacao.slideAtual + 1 }}/{{
            slidesEmApresentacao.totalSlides
          }}
        </span>

        <!-- Botão Avançar Slide -->
        <button
          class="slide-nav-button"
          title="Próximo Slide (Seta Direita)"
          @click="proximoSlide"
        >
          <font-awesome-icon
            :icon="['fas', 'chevron-right']"
            size="sm"
          />
        </button>
      </div>
    </div>
    <div class="menu-grid">
      <button
        type="button"
        :disabled="processando"
        @click="() => emit('salvar')"
        class="menu-button btn-success"
      >
        <SaveIcon
          :size="20"
          v-if="!processando"
        />
        <BSpinner
          small
          v-else
        />
        Salvar
      </button>

      <button
        v-if="
          roteiroEmEdicao.codRoteiroPresidente &&
          roteiroEmEdicao.reuniaoSelecionada
        "
        type="button"
        :disabled="processando"
        @click="emit('atualizarOrdemDia')"
        class="menu-button btn-secondary"
      >
        <ReloadIcon
          :size="20"
          v-if="!processando"
        />
        <BSpinner
          small
          v-else
        />
        Ordem do Dia
      </button>

      <button
        v-if="
          roteiroEmEdicao.codRoteiroPresidente &&
          roteiroEmEdicao.reuniaoSelecionada
        "
        type="button"
        :disabled="processando"
        @click="emit('atualizarOradores')"
        class="menu-button btn-secondary"
      >
        <ReloadIcon
          :size="20"
          v-if="!processando"
        />
        <BSpinner
          small
          v-else
        />
        Oradores
      </button>

      <button
        v-if="roteiroEmEdicao.codRoteiroPresidente"
        type="button"
        class="menu-button btn-light"
        @click="abrirCampoCompartilhar"
      >
        <ShareIcon :size="20" />
        Apresentar
      </button>

      <button
        type="button"
        class="menu-button btn-danger"
        @click="onGeneratePDF"
      >
        <PdfIcon :size="20" />
        <BSpinner
          v-if="processando"
          small
        />
        Gerar PDF
      </button>
    </div>

    <div
      v-if="mostrarLinkCompartilhar"
      class="link-container"
    >
      <div class="input-group">
        <input
          type="text"
          class="form-control"
          :value="linkApresentacao"
          readonly
        />
        <button
          class="btn btn-outline-secondary"
          title="Copiar Link"
          @click="copiarLink"
        >
          <CopyIcon :size="20" />
        </button>
        <button
          class="btn btn-outline-secondary"
          title="Fechar"
          @click="fecharCampoCompartilhar"
        >
          <CloseIcon :size="20" />
        </button>
      </div>
      <small
        v-if="copiado"
        class="text-success mt-2"
      >
        Link copiado para a área de transferência
      </small>
    </div>
  </div>
</template>

<style scoped>
.slide-indicator {
  position: fixed;
  left: 10px;
  bottom: 70px;
  z-index: 1000;
  background-color: rgba(0, 0, 0, 0.7);
  color: white;
  border-radius: 4px;
  padding: 8px 12px;
  font-size: 14px;
  display: flex;
  align-items: center;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.slide-indicator-content {
  display: flex;
  align-items: center;
  gap: 8px;
}

.slide-indicator-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #ff5252;
  animation: pulse 2s infinite;
}

.slide-nav-button {
  background: rgba(255, 255, 255, 0.15);
  border: none;
  border-radius: 50%;
  color: white;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  cursor: pointer;
  transition: all 0.2s ease;
  opacity: 0.7;
}

.slide-nav-button:hover {
  background: rgba(255, 255, 255, 0.3);
  opacity: 1;
  transform: scale(1.05);
}

.slide-nav-button:active {
  transform: scale(0.95);
}

.slide-nav-button:focus {
  outline: none;
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.3);
}

.slide-indicator-content {
  display: flex;
  align-items: center;
  gap: 10px;
}

@keyframes pulse {
  0% {
    background-color: #ff5252;
    box-shadow: 0 0 0 0 rgba(255, 82, 82, 0.7);
  }
  70% {
    background-color: #ff7676;
    box-shadow: 0 0 0 6px rgba(255, 82, 82, 0);
  }
  100% {
    background-color: #ff5252;
    box-shadow: 0 0 0 0 rgba(255, 82, 82, 0);
  }
}
</style>
