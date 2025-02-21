<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router';
import Header from '@/components/Header.vue';
import MenuLateral from '@/components/MenuLateral.vue';
import { computed, onUnmounted } from 'vue';
// import TestCollapse from '@/components/TestCollapse.vue';

const route = useRoute();
const layout = computed(() => {
  return route.meta.layout || null;
});

onUnmounted(() => {
  return route.meta.layout || null;
});
</script>

<template>
  <component :is="layout || 'div'">
    <!-- <TestCollapse /> -->
    <template v-if="!layout">
      <div>
        <Header />
      </div>
      <div class="container-fluid">
        <div class="row">
          <div
            v-if="!route.meta.hideMenu"
            class="col-md-3 col-lg-2 col-sm-3 col-xs-3 menu-lateral"
          >
            <MenuLateral />
          </div>
          <div
            id="main-container"
            class="col-md-9 col-lg-10 col-sm-9 col-xs-9 main-container"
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
