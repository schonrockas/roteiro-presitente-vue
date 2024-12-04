<script setup lang="ts">
import { useVisibilidade } from '@/composables/useVisibilidadeWs';
import { useRoteiroStore } from '@/stores/useRoteiroStore';
import {defineModel, nextTick} from 'vue';

const visibilidade = defineModel<boolean>({required: true});

const {roteiroEmEdicao} = useRoteiroStore();

const {enviarMensagemVisibilidade} = useVisibilidade(roteiroEmEdicao);

export interface VisibilidadeElementoProps {
  idSecaoRoteiro: string
}

const props = defineProps<VisibilidadeElementoProps>();

const alternarVisibilidade =  async () => {
  visibilidade.value = !visibilidade.value;
  await nextTick();
  enviarMensagemVisibilidade(props.idSecaoRoteiro, visibilidade.value);
};

</script>

<template>
  <font-awesome-icon
    @click="alternarVisibilidade"
    :icon="['fa', visibilidade ? 'eye' : 'eye-slash']"
    alt="Controle de visão"
    title="Mostrar/Esconder Componente"
    :class="['icon-eye', visibilidade ? 'visivel' : 'oculto']"
  />
</template>

<style scoped>
.visivel {
  color: green;
}

.icon-eye {
  margin-left: auto;
}

.oculto {
  color: #d3d3d3;
}
</style>