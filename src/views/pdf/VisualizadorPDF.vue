<script setup lang="ts">
import Roteiro from '@/views/roteiro/domain/roteiro';
import axios from '@/plugins/axios';
import {onMounted, ref} from 'vue';
import VuePdfEmbed from 'vue-pdf-embed';

export interface VisualizadorPdfProps {
  roteiroEmEdicao: Roteiro;
}

const props = defineProps<VisualizadorPdfProps>();

const pdfSource = ref<string | null>(null);
const processando = ref(false);

const emit = defineEmits(['error', 'download']);

const gerarPDF = async (): Promise<void> => {
  try {
    processando.value = true;
    const response = await axios.post(
      '/v1/roteiros/gerarPdf',
      props.roteiroEmEdicao,
      {
        headers: {
          'Content-Type': 'application/json',
        },
        responseType: 'arraybuffer',
      }
    );

    const blob = new Blob([response.data], {type: 'application/pdf'});
    const url = URL.createObjectURL(blob);
    pdfSource.value = url;
  } catch {
    emit('error');
  } finally {
    processando.value = false;
  }
};

const baixarPDF = (): void => {
  if (pdfSource.value) {
    const link = document.createElement('a');
    link.href = pdfSource.value;
    link.download = `${props.roteiroEmEdicao.roteiro.apelido} - roteiro.pdf`;
    link.click();
  }
};

onMounted(async () => {
  await gerarPDF();
});
</script>

<template>
  <div>
    <div class="d-flex justify-content-center">
      <BSpinner
        variant="success"
        v-if="processando"
      />
    </div>
    <VuePdfEmbed
      v-if="pdfSource && !processando"
      :source="pdfSource"
      style="width: 100%; height: 60vh; overflow-y: auto"
    />
    <div
      class="d-flex justify-content-center mt-3"
      v-if="pdfSource && !processando"
    >
      <button
        class="btn btn-primary"
        @click="baixarPDF"
      >
        Baixar PDF
      </button>
    </div>
  </div>
</template>

<style scoped>
.pdf-container {
  width: 100%;
  height: 100%;
  overflow-y: auto;
}

.vue-pdf-embed {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>
