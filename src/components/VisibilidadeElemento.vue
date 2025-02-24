<script setup lang="ts">
import {useVisibilidade} from '@/composables/useVisibilidadeWs';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {useMenuControlStore} from '@/stores/useMenuControlStore';
import {computed, defineModel, nextTick, onMounted} from 'vue';

const visibilidade = defineModel<boolean>({required: true});

const {roteiroEmEdicao, salvarRoteiro} = useRoteiroStore();
const {setVisibilityState, updateSuccessorsVisibility, isVisible} = useMenuControlStore();

const {enviarMensagemVisibilidade} = useVisibilidade(roteiroEmEdicao);

export interface VisibilidadeElementoProps {
  idSecaoRoteiro: string;
}
const visibilidadeStore = computed(() => isVisible(props.idSecaoRoteiro));


const props = defineProps<VisibilidadeElementoProps>();

const alternarVisibilidade = async (): Promise<void> => {
  visibilidade.value = !visibilidade.value;
  await nextTick();
  if(roteiroEmEdicao.codRoteiroPresidente) {
    enviarMensagemVisibilidade(props.idSecaoRoteiro, visibilidade.value);
  }
  salvarRoteiro();
  setVisibilityState(props.idSecaoRoteiro, visibilidade.value);
  updateSuccessorsVisibility(props.idSecaoRoteiro, visibilidade.value);
};

onMounted(() => {
  setVisibilityState(props.idSecaoRoteiro, visibilidade.value);
});

</script>

<template>
  <input
    :id="props.idSecaoRoteiro"
    type="hidden"
  >
  <font-awesome-icon
    :tabindex="0"
    :class="['icon-eye', visibilidadeStore ? 'visivel' : 'oculto']"
    :icon="['fa', visibilidadeStore ? 'eye' : 'eye-slash']"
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
  cursor: pointer;
}
.oculto {
  color: #d3d3d3;
}
</style>
