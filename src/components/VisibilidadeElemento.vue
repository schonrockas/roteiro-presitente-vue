<script setup lang="ts">
import {defineModel} from 'vue';

const visibilidade = defineModel<boolean>({required: true});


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