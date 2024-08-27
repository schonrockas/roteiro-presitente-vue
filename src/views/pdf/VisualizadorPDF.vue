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
const processando = ref(false);


const downloadPDF = async () => {
  if (pdfSource.value) {
   /* arquivoService.baixarArquivo(`${props.roteiroEmEdicao.apelido} - roteiro.pdf`, 
        pdfSource.value);*/
    emit('download', {conteudo: pdfSource.value, titulo: 'roteiro.pdf'})    
  }
};

const emit = defineEmits(['error', 'download']);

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
    
   /*arquivoService.baixarArquivo(`${props.roteiroEmEdicao.apelido} - roteiro.pdf`, 
    pdfSource.value);*/
  } catch {
    emit('error');
  } finally {
    processando.value = false;
  }
}

onMounted(async () => {
    await gerarPDF();
});
</script>

<template>
    <div>
        <div class="d-flex justify-content-center">
            <BSpinner variant="success" v-if="processando"/>
        </div>
        <VuePdfEmbed
            v-if="pdfSource && !processando"
            :source="pdfSource"
            style="width:100%; height:60vh; overflow-y:auto;"
        />
        <div class="mt-2 d-flex justify-content-center">
            <button @click="downloadPDF" class="btn btn-success" 
                :disabled="processando">Baixar PDF</button>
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
    width: 100%; /* Ajusta a largura para 100% do contêiner */
    height: 100%; /* Ajusta a altura para preencher o contêiner */
    object-fit: contain; /* Mantém o conteúdo ajustado sem rolagem horizontal */
}
</style>
