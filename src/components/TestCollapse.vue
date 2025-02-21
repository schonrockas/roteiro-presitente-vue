<script setup lang="ts">
import { useMenuControlStore } from '@/stores/useMenuControlStore';
import LinkGroup from '@/components/LinkGroup.vue';

const menuControlStore = useMenuControlStore();
const testId = 'test-collapse';

const toggleTestCollapse = () : void => {
  menuControlStore.toggleCollapse(testId);
};
</script>

<template>
  <div>
    <button @click="toggleTestCollapse">Toggle Collapse</button>
    <LinkGroup :enabled-collapse="true" :id="testId">
      <template #link-pai>
        <div>Link Pai</div>
      </template>
      <div>Conteúdo colapsável</div>
    </LinkGroup>
  </div>
</template>

<style scoped>
/* Adicione estilos aqui, se necessário */
</style>
