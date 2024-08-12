<script setup lang="ts">
import Roteiro from '@/models/roteiro';
import axios from '@/plugins/axios';
import arquivoService from '@/services/arquivoService';
import { onMounted, ref } from 'vue';
import VuePdfEmbed from 'vue-pdf-embed';

export interface VisualizadorPdfProps {
    roteiroEmEdicao: Roteiro
}

const props = defineProps<VisualizadorPdfProps>();

const pdfSource = ref<string | null>(null);
const numPages = ref<number>(0);
const pageNumber = ref<number>(1)
const processando = ref(false);

const onDocumentLoadSuccess = (pdf) => {
  numPages.value = pdf._pdfInfo.numPages;
};


const goToPreviousPage = () => {
  if (pageNumber.value > 1) {
    pageNumber.value--;
  }
};

const goToNextPage = () => {
  if (pageNumber.value < numPages.value) {
    pageNumber.value++;
  }
};

const downloadPDF = () => {
  console.log("baixar pdf", pdfSource.value);
  if (pdfSource.value) {
    arquivoService.baixarArquivo(`${props.roteiroEmEdicao.apelido} - roteiro.pdf`, 
        pdfSource.value);
  }
};

const emit = defineEmits(['error']);

const gerarPDF = async () => {
  try {
    processando.value = true;
    const response = await axios.post('/v1/roteiros/gerarPdf', props.roteiroEmEdicao, {
      headers: {
        'Content-Type': 'application/json'
      },
      responseType: 'arraybuffer'
    });

    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    pdfSource.value = url;
  }catch {
    emit('error');
  } finally {
    processando.value = false;
  }
}

onMounted(async () => {
    await gerarPDF();
});

</script>

<template >
    <div>
        <div class="d-flex justify-content-center">
            <BSpinner variant="success" v-if="processando"/>
        </div>
        <VuePdfEmbed
            v-if="pdfSource && !processando"
            :source="pdfSource"
            :page="pageNumber"
            @page-loaded="onDocumentLoadSuccess"
            style="width:100%; height:500px;"
        />
        <div class="d-flex justify-content-between align-items-center mt-2">
            <button @click="goToPreviousPage" 
                    :disabled="pageNumber <= 1" 
                    class="btn btn-primary">Página Anterior</button>
            <span>Página {{ pageNumber }} de {{ numPages }}</span>
            <button @click="goToNextPage" 
                    :disabled="pageNumber >= numPages" 
                    class="btn btn-primary">Próxima Página</button>
        </div>
        <div class="mt-2 d-flex justify-content-center">
            <button @click="downloadPDF" class="btn btn-success" 
                :disabled="processando">Baixar PDF</button>
        </div>
    </div>
</template>

<style>
    
</style>