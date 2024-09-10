<script setup lang="ts">
import Roteiro from '@/models/roteiro';
import SaveIcon from 'vue-material-design-icons/ContentSave.vue';
import ReloadIcon from 'vue-material-design-icons/Reload.vue';
import 'vue-pdf-embed/dist/styles/annotationLayer.css'
import 'vue-pdf-embed/dist/styles/textLayer.css'

export interface MenuRoteiroProps {
  processando?: boolean,
  roteiroEmEdicao: Roteiro
  
}

const props = withDefaults(defineProps<MenuRoteiroProps>(), {
  processando: false,
});

const emit = defineEmits(['salvar', 'gerarPdf', 'atualizarOrdemDia', 'atualizarOradores']);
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
    <div class="col-sm">
      <button
        type="button"
        @click="() => emit('gerarPdf')"
        v-if="roteiroEmEdicao.codRoteiroPresidente"
        :disabled="processando"
        class="btn btn-dark btn-block mb-2 btn-gravar col-12">
        <BSpinner small v-if="processando"/>
        <font-awesome-icon v-else icon="fa-light fa-file-pdf" />
        Gerar PDF
      </button>
    </div>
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
   
  </div>
</template>

<style scoped>
</style>