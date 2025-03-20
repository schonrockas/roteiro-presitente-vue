<script setup lang="ts">
import {ref} from 'vue';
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
</script>

<template>
  <div class="menu-rodape">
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
          class="btn btn-outline-danger"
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
.menu-rodape {
  position: fixed;
  bottom: 0;
  left: 10px;
  right: 10px;
  background-color: #f9f9f9;
  box-shadow: 0 -2px 5px rgba(0, 0, 0, 0.1);
  padding: 10px 15px;
  border-radius: 12px 12px 0 0;
  display: flex;
  flex-direction: column;
  align-items: right;
  z-index: 1000;
}

.menu-grid {
  display: flex;
  justify-content: right;
  gap: 10px;
  width: 100%;
}

.menu-button {
  background-color: #fff;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 5px 8px;
  font-size: 14px;
  font-weight: 600;
  color: #333;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  transition: all 0.3s ease;
  min-width: 80px;
}

.menu-button:hover {
  background-color: #f1f1f1;
  box-shadow: 0px 2px 5px rgba(0, 0, 0, 0.1);
  transform: scale(1.02);
}

.btn-success {
  background-color: #28a745;
  color: #fff;
}

.btn-success:hover {
  background-color: #218838;
}

.btn-secondary {
  background-color: #6c757d;
  color: #fff;
}

.btn-secondary:hover {
  background-color: #5a6268;
}

.btn-light {
  background-color: #f8f9fa;
  color: #333;
}

.btn-light:hover {
  background-color: #e2e6ea;
}

.btn-danger {
  background-color: #dc3545;
  color: #fff;
}

.btn-danger:hover {
  background-color: #c82333;
}

/* Link compartilhável */
.link-container {
  margin-top: 10px;
  text-align: center;
}

.input-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.text-success {
  color: #28a745;
}
</style>
