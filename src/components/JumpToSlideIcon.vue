<script setup lang="ts">
import {useHandleApresentacao} from '@/composables/useHandleApresentacao';

defineProps<{
  isApresentando: boolean;
}>();

const {isApresentando: renderizarApresentacao} = useHandleApresentacao();

const emit = defineEmits(['apresentarSecao']);
</script>

<template>
  <div
    class="icon-container"
    v-show="renderizarApresentacao"
  >
    <div class="vertical-separator"></div>
    <font-awesome-icon
      class="jum-to-slide-icon"
      :icon="['fa', 'circle-play']"
      :class="[isApresentando ? 'apresentando' : '']"
      @click="emit('apresentarSecao')"
    />
  </div>
</template>

<style scoped>
.icon-container {
  display: flex;
  align-items: center;
}

.vertical-separator {
  width: 1px;
  height: 20px;
  background-color: #ccc;
  margin-right: 10px;
}

.jum-to-slide-icon {
  cursor: pointer;
}

.apresentando {
  color: black;
}

.jum-to-slide-icon:active {
  transform: scale(1.2);
}

.jum-to-slide-icon.clicked {
  color: green;
}
</style>
