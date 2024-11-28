<script setup lang="ts">
import {RoteiroProcedimental} from '@/views/ordemDia/types/Procedimental';
import ItemProcedimentaisNavegacao from '@/components/ItemProcedimentaisNavegacao.vue';

export interface ItemProcedimentaisNavegacaoDestaqueProps {
  roteiros: RoteiroProcedimental[];
  uuidSecaoRoteiroEmApresentacao?: string;
}

defineProps<ItemProcedimentaisNavegacaoDestaqueProps>();

export interface DestaqueNavegacaoEmits {
  (event: 'apresentarSecao', payload: {uuid: string}) : void;
}

const emit = defineEmits<DestaqueNavegacaoEmits>();


</script>

<template>
  <div v-for="(roteiro, indexRoteiro) in roteiros" :key="indexRoteiro">
    <ItemProcedimentaisNavegacao
      :roteiroProcedimental="roteiro"
      :enable-collapse="true"
      :uuid-secao-em-apresentacao="uuidSecaoRoteiroEmApresentacao"
      @apresentar-secao="(payload) => emit('apresentarSecao',payload)"
      :titulo="roteiro.titulo">
    </ItemProcedimentaisNavegacao>
  </div>
</template>

<style scoped>
</style>