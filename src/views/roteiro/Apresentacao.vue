<script setup lang="ts">
import Roteiro from '@/models/roteiro';
import axios from '@/plugins/axios';
import { useRoteiroStore } from '@/stores/useRoteiroStore';
import { useCustomToast } from '@/utils/messageToast';
import { onMounted, ref } from 'vue';
import SlideShow from '@/components/SlideShow.vue';

const store = useRoteiroStore();

const roteiroData = ref({
  titulo: '',
  subtitulo: '',
  slides: [] as { titulo: string; subtitulo?: string; conteudo: string }[]
});

const props = defineProps<{
  codRoteiroPresidente?: number
}>();

const slidesData = ref<{ titulo: string; subtitulo?: string; conteudo: string }[] | null>(null);

export interface RoteiroProps {
  codRoteiroPresidente?: number
}
const msg = useCustomToast();

const obterRoteiroParaEdicao = () => {
  axios.get<Roteiro>(`/v1/roteiros/${props.codRoteiroPresidente}`)
    .then(({ data }) => {
      roteiroData.value.slides.push({ "titulo": "Abertura", "conteudo": data.abertura });
      roteiroData.value.slides.push({ "titulo": "Atas", "conteudo": data.atas });
      roteiroData.value.slides.push({ "titulo": "Encerramento", "conteudo": data.encerramento });
      data.ordemDia.forEach(od => {
        od.subsessao.forEach(ss => {
          ss.proposicoes.forEach(p => {
            roteiroData.value.slides.push({ "titulo": p.tituloFormatado, "conteudo": p.nomeProposicaoExtenso }); // ajustar para o conteudo correto
          });
        });
      });

      slidesData.value = [...roteiroData.value.slides];
    })
    .catch((error) => {
      console.log(error);
      msg.showError("Erro interno ao tentar obter o roteiro");
    });
}

onMounted(() => {
  obterRoteiroParaEdicao();
});
</script>

<template>
  <div>
    <SlideShow v-if="slidesData" :slides="slidesData" />
    <div v-else>Carregando slides...</div> 
  </div>
</template>

<style scoped></style>