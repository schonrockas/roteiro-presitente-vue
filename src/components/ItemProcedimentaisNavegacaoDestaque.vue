<script setup lang="ts">
import {RoteiroProcedimental} from '@/views/ordemDia/types/Procedimental';
import ItemProcedimentaisNavegacao from '@/components/ItemProcedimentaisNavegacao.vue';

export interface ItemProcedimentaisNavegacaoDestaqueProps {
  uuidSecaoRoteiroEmApresentacao?: string;
}

defineProps<ItemProcedimentaisNavegacaoDestaqueProps>();

export interface DestaqueNavegacaoEmits {
  (event: 'apresentarSecao', payload: {uuid: string}): void;
}

const emit = defineEmits<DestaqueNavegacaoEmits>();

const roteiros = defineModel<RoteiroProcedimental[]>({
  required: true,
});
</script>

<template>
  <div
    v-for="(roteiro, indexRoteiro) in roteiros"
    :key="indexRoteiro"
  >
    <ItemProcedimentaisNavegacao
      v-model="roteiros[indexRoteiro]"
      :enable-collapse="true"
      :uuid-secao-em-apresentacao="uuidSecaoRoteiroEmApresentacao"
      :titulo="roteiro.titulo"
      @apresentar-secao="(payload) => emit('apresentarSecao', payload)"
    />
  </div>
</template>

<style scoped></style>
