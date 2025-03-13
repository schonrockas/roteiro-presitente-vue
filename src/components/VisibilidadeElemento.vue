<script setup lang="ts">
import {useVisibilidade} from '@/composables/useVisibilidadeWs';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {useMenuControlStore} from '@/stores/useMenuControlStore';
import {computed, defineModel, nextTick, onMounted, watch} from 'vue';

const visibilidade = defineModel<boolean>({required: true});

const {roteiroEmEdicao, salvarRoteiro} = useRoteiroStore();
const storeMenuControl = useMenuControlStore();

const {enviarMensagemVisibilidade} = useVisibilidade(roteiroEmEdicao);

export interface VisibilidadeElementoProps {
  idSecaoRoteiro: string;
}
const visibilidadeStore = computed(() =>
  storeMenuControl.isVisible(props.idSecaoRoteiro)
);

const props = defineProps<VisibilidadeElementoProps>();

const alternarVisibilidade = async (): Promise<void> => {
  visibilidade.value = !visibilidade.value;
  await nextTick();
  if (roteiroEmEdicao.codRoteiroPresidente) {
    enviarMensagemVisibilidade(props.idSecaoRoteiro, visibilidade.value);
  }
  salvarRoteiro();
  storeMenuControl.setVisibilityState(props.idSecaoRoteiro, visibilidade.value);
  storeMenuControl.updateSuccessorsVisibility(
    props.idSecaoRoteiro,
    visibilidade.value
  );
  storeMenuControl.updateAntecessorVisibility(
    props.idSecaoRoteiro,
    visibilidade.value
  );
};

onMounted(() => {
  storeMenuControl.setVisibilityState(props.idSecaoRoteiro, visibilidade.value);
});

// propagar a visibilidade para o componente pai
watch(
  () => visibilidadeStore.value,
  (newValue) => {
    visibilidade.value = newValue;
  }
);
</script>

<template>
  <font-awesome-icon
    :tabindex="0"
    :class="[
      'icon-eye',
      visibilidadeStore && visibilidade ? 'visivel' : 'oculto',
    ]"
    :icon="['fa', visibilidadeStore && visibilidade ? 'eye' : 'eye-slash']"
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
