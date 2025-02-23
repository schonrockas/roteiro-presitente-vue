<script setup lang="ts">
import {useVisibilidade} from '@/composables/useVisibilidadeWs';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {useMenuControlStore} from '@/stores/useMenuControlStore';
import {defineModel, nextTick, watch} from 'vue';

const visibilidade = defineModel<boolean>({required: true});

const {roteiroEmEdicao, salvarRoteiro} = useRoteiroStore();
const {setVisibilityState} = useMenuControlStore();

const {enviarMensagemVisibilidade} = useVisibilidade(roteiroEmEdicao);

export interface VisibilidadeElementoProps {
  idSecaoRoteiro: string;
}

const props = defineProps<VisibilidadeElementoProps>();

const alternarVisibilidade = async (): Promise<void> => {
  visibilidade.value = !visibilidade.value;
  await nextTick();
  // alert(props.idSecaoRoteiro);
  if(roteiroEmEdicao.codRoteiroPresidente) {
    enviarMensagemVisibilidade(props.idSecaoRoteiro, visibilidade.value);
  }
  salvarRoteiro();
  setVisibilityState(props.idSecaoRoteiro, visibilidade.value);
};

watch(() => visibilidade.value, (newVal) => {
  setVisibilityState(props.idSecaoRoteiro, newVal);
});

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
