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
      <div class="app-container">
        <aside v-if="!route.meta.hideMenu" class="menu-lateral">
          <MenuLateral />
        </aside>
        <main class="main-container">
          <RouterView :key="$route.fullPath" />
        </main>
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
  flex: 1;
  background-color: #f8f9fa;
  padding: 1rem;
  box-shadow: 2px 0 5px rgba(0, 0, 0, 0.1);
}

.main-container {
  flex: 3;
  padding: 1rem;
  overflow: auto;
}
/* Layout */
.app-container {
  display: flex;
  min-height: 100vh;
}

.menu-lateral {
  width: 100%;
  max-width: 380px;
  flex: 1;
  background-color: #f8f9fa;
  padding: 1rem;
  box-shadow: 2px 0 5px rgba(0, 0, 0, 0.1);
  overflow-y: auto;
}

.main-container {
  flex: 3;
  padding: 1rem;
  overflow-y: auto;
}

::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: #f0f0f0;
  border-radius: 10px;
}

::-webkit-scrollbar-thumb {
  background: rgba(180, 180, 180, 0.6);
  border-radius: 10px;
  transition: background 0.3s ease;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(140, 140, 140, 0.8);
}
</style>
