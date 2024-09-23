<script setup lang="ts">
import { computed } from 'vue';

export interface VisibilidadeElementoProps {
  id: string;
  titulo?: string;
  placeholder?: string;
  ancora?: string;
  visibilidadeComponentes: { elemento: string, visivel: boolean }[];
  isApresentando?: boolean
}

const props = withDefaults(defineProps<VisibilidadeElementoProps>(), {
  placeholder: `Controle de visibilidade do elemento`,
  isApresentando: false
});

const visibilidade = computed({
  get: () => {
    if (!props.visibilidadeComponentes) return true;
    const componente = props.visibilidadeComponentes.find(c => c.elemento === props.id);
    return componente ? componente.visivel : true;
  },
  set: (newValue) => {
    if (!props.visibilidadeComponentes) return;
    const componente = props.visibilidadeComponentes.find(c => c.elemento === props.id);
    if (componente) {
      componente.visivel = newValue;
    } else {
      props.visibilidadeComponentes.push({ elemento: props.id, visivel: newValue });
    }
  },
});

const alternarVisibilidade = () => {
  visibilidade.value = !visibilidade.value;
};
</script>

<template>
  <font-awesome-icon
    @click="alternarVisibilidade"
    :icon="['fa', visibilidade ? 'eye' : 'eye-slash']"
    alt="Controle de visão"
    title="Mostrar/Esconder Componente"
    :class="['icon-eye', visibilidade && !isApresentando? 'visivel' : 'oculto', isApresentando ? 'apresentando' : 'visivel']"
  />
</template>

<style scoped>
.apresentando {
  color: #ff4d4d;
}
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