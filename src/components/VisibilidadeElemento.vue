<script setup lang="ts">
import {useVisibilidade} from '@/composables/useVisibilidadeWs';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {defineModel, nextTick} from 'vue';

const visibilidade = defineModel<boolean>({required: true});

const {roteiroEmEdicao, salvarRoteiro} = useRoteiroStore();

const {enviarMensagemVisibilidade} = useVisibilidade(roteiroEmEdicao);

export interface VisibilidadeElementoProps {
  idSecaoRoteiro: string;
}
const emit = defineEmits<{
  (event: 'acordarPai', novoValor: boolean): void;
  (event: 'ordemPai', novoValor: boolean): void;
}>();

const props = defineProps<VisibilidadeElementoProps>();

const alternarVisibilidade = async (): Promise<void> => {
  visibilidade.value = !visibilidade.value;
  await nextTick();

  if (visibilidade.value) {
    emit('acordarPai', visibilidade.value);
  }
  emit('ordemPai', visibilidade.value);
  if (roteiroEmEdicao.codRoteiroPresidente) {
    enviarMensagemVisibilidade(props.idSecaoRoteiro, visibilidade.value);
    salvarRoteiro();
  }
};
</script>

<template>
  <font-awesome-icon
    :tabindex="0"
    :class="['icon-eye', visibilidade ? 'visivel' : 'oculto']"
    :icon="['fa', visibilidade ? 'eye' : 'eye-slash']"
    alt="Controle de visão"
    title="Mostrar/Esconder Componente"
    @click="alternarVisibilidade"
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
