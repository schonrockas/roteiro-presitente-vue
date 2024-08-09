<script setup lang="ts">
import SaveIcon from 'vue-material-design-icons/ContentSave.vue';
import ReloadIcon from 'vue-material-design-icons/Reload.vue';
import VuePdfEmbed from 'vue-pdf-embed'

export interface MenuRoteiroProps {
  processando?: boolean
}

const emit = defineEmits(['salvar']);

const props = withDefaults(defineProps<MenuRoteiroProps>(), {
  processando: false
});

import 'vue-pdf-embed/dist/styles/annotationLayer.css'
import 'vue-pdf-embed/dist/styles/textLayer.css'
const emit = defineEmits(['salvar', 'gerarPdf']);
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
        :disabled="processando"
        @click=""
        class="btn btn-dark btn-block mb-2 btn-gravar col-12">
        <font-awesome-icon icon="fa-light fa-file-pdf" />
        Gerar PDF
      </button>
    </div>
    <div class="col-sm">
      <button
        type="button"
        :disabled="processando"
        @click=""
        class="btn btn-warning btn-block mb-2 col-12">
        <ReloadIcon :size="27"/>
        Atualizar Ordem do Dia
      </button>
    </div>
  </div>
</template>

<style scoped>

</style>