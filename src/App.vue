<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router';
import Header from '@/components/Header.vue';
import MenuLateral from '@/components/MenuLateral.vue';
import { computed, onUnmounted } from 'vue';

const route = useRoute();
const layout = computed(() => route.meta.layout || null);

onUnmounted(() => route.meta.layout || null);
</script>

<template>
  <component :is="layout || 'div'">
    <template v-if="!layout">
      <div>
        <Header />
      </div>
      <div class="container-fluid">
        <div class="row">
          <div
            v-if="!route.meta.hideMenu"
            class="menu-lateral"
          >
            <MenuLateral />
          </div>
          <div
            id="main-container"
            class="main-container"
          >
            <RouterView :key="$route.fullPath" />
          </div>
        </div>
      </div>
      <BToastOrchestrator />
      <BModalOrchestrator />
    </template>
    <template v-else>
      <RouterView :key="$route.fullPath" />
    </template>
  </component>
</template>

<style scoped>
.app-container {
  display: flex;
  min-height: 100vh;
}

.menu-lateral {
  width: 100%;
  max-width: 380px;
  height: calc(100vh - 134px); /* Ajuste a altura */
  max-height: calc(100vh - 134px); /* Reduza a margem superior */
  flex: 1;
  background-color: #f8f9fa;
  padding: 1rem;
  box-shadow: 2px 0 5px rgba(0, 0, 0, 0.1);
  overflow-y: auto;
  margin-bottom: 50px; /* Adicione uma margem inferior */
}

.main-container {
  flex: 3;
  padding: 1rem;
  overflow-y: auto;
}

.menu-content {
  background-color: white;
  padding: 15px;
}

::-webkit-scrollbar {
  width: 7px; /* Largura da barra de rolagem vertical */
  height: 3px !important; /* Altura da barra de rolagem horizontal */
}

::-webkit-scrollbar-track {
  background: #f0f0f0;
  border-radius: 10px;
}

::-webkit-scrollbar-thumb {
  background: #a0aa9c;
  border-radius: 10px;
  transition: background 0.3s ease;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(140, 140, 140, 0.8);
}
</style>
