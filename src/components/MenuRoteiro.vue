<script setup lang="ts">
import Roteiro from '@/models/roteiro';
import {ref} from 'vue';
import SaveIcon from 'vue-material-design-icons/ContentSave.vue';
import ReloadIcon from 'vue-material-design-icons/Reload.vue';
import ShareIcon from 'vue-material-design-icons/ShareVariant.vue';
import CopyIcon from 'vue-material-design-icons/ContentCopy.vue';
import 'vue-pdf-embed/dist/styles/annotationLayer.css';
import 'vue-pdf-embed/dist/styles/textLayer.css';

export interface MenuRoteiroProps {
  processando?: boolean,
  roteiroEmEdicao: Roteiro
  
}

const props = withDefaults(defineProps<MenuRoteiroProps>(), {
  processando: false,
});

const emit = defineEmits(['salvar', 'gerarPdf', 'atualizarOrdemDia', 'atualizarOradores']);
const mostrarLinkCompartilhar = ref(false); 
const copiado = ref(false); 


const linkApresentacao = ref('');

const abrirCampoCompartilhar = () => {
  linkApresentacao.value = `${window.location.origin}/apresentacao/${props.roteiroEmEdicao.codRoteiroPresidente}`;
  mostrarLinkCompartilhar.value = !mostrarLinkCompartilhar.value;
  window.open(linkApresentacao.value, '_blank');
};


const copiarLink = () => {
  navigator.clipboard.writeText(linkApresentacao.value)
    .then(() => {
      copiado.value = true;
      setTimeout(() => {
        copiado.value = false;
        mostrarLinkCompartilhar.value = false;
      }, 5000);
    })
    .catch(err => {
      console.error('Erro ao copiar o link: ', err);
    });
};
</script>

<template>
  <div class="row flex-column" style="padding-top: 5%;">
    <div class="col-sm">
      <button type="button"
        :disabled="processando"
        @click="() => emit('salvar')" class="btn btn-success btn-block mb-2 btn-gravar col-12">
          <BSpinner small v-if="processando"/>
          <SaveIcon v-else :size="27" /> Salvar Roteiro
      </button>
    </div>
<!--    <div class="col-sm">-->
<!--      <button-->
<!--        type="button"-->
<!--        @click="() => emit('gerarPdf')"-->
<!--        v-if="roteiroEmEdicao.codRoteiroPresidente"-->
<!--        :disabled="processando"-->
<!--        class="btn btn-dark btn-block mb-2 btn-gravar col-12">-->
<!--        <BSpinner small v-if="processando"/>-->
<!--        <font-awesome-icon v-else icon="fa-light fa-file-pdf" />-->
<!--        Gerar PDF-->
<!--      </button>-->
<!--    </div>-->
    <div class="col-sm">
      <button
        type="button"
        :disabled="processando"
        @click="emit('atualizarOrdemDia')"
        v-if="roteiroEmEdicao.codRoteiroPresidente"
        class="btn btn-warning btn-block mb-2 col-12">
        <BSpinner small v-if="processando"/>
        <ReloadIcon v-else :size="27"/>
        Atualizar Ordem do Dia
      </button>
    </div>
    <div class="col-sm">
      <button
        type="button"
        :disabled="processando"
        @click="emit('atualizarOradores')"
        v-if="roteiroEmEdicao.codRoteiroPresidente"
        class="btn btn-info btn-block mb-2 col-12">
        <BSpinner small v-if="processando"/>
        <ReloadIcon v-else :size="27"/>
        Atualizar Oradores
      </button>   
    </div>
      <div class="col-sm">
        <button
          type="button"     
          v-if="roteiroEmEdicao.codRoteiroPresidente"
          class="btn btn-light btn-block mb-2 col-12"
          @click="abrirCampoCompartilhar">
          <ShareIcon :size="24"/>
          <BSpinner small v-if="processando"/>
          Iniciar Apresentação
        </button>
        
        <div v-if="mostrarLinkCompartilhar" class="mt-2">
          <div class="input-group">
            <input type="text" class="form-control" :value="linkApresentacao" readonly>
            <button  class="btn btn-outline-secondary" type="button" @click="copiarLink" title="Copiar Link" > 
              <CopyIcon :size="24" />
            </button>
          </div>
          <small v-if="copiado" class="text-success mt-2 d-block">Link copiado para a área de transferência</small>
        </div>
      </div>
    </div>
</template>

<style scoped>
</style>