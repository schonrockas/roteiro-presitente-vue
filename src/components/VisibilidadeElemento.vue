<script setup lang="ts">
import {computed} from 'vue';
import Roteiro from '@/models/roteiro';
import {useVisibilidade} from '@/composables/useVisibilidadeWs';


export interface VisibilidadeElementoProps {
  id: string;
  titulo?: string;
  placeholder?: string;
  ancora?: string;
  roteiro: Roteiro;
}

const props = withDefaults(defineProps<VisibilidadeElementoProps>(), {
  placeholder: `Controle de visibilidade do elemento`,
});

const visibilidade = computed({
  get: () => {
    if (!props.roteiro) return true;
    return props.roteiro.getVisibilidadeComponente(props.id);
  },
  set: (newValue) => {
    if (!props.roteiro) return;
    props.roteiro.setVisibilidadeComponente(props.id, newValue);
  },
});

const {enviarMensagemVisibilidade} = useVisibilidade(props.roteiro);

const alternarVisibilidade = () => {
  visibilidade.value = !visibilidade.value;
  enviarMensagemVisibilidade(props.id, visibilidade.value);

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