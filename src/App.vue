<script setup lang="ts">
import {RouterView, useRoute} from 'vue-router';
import Header from '@/components/Header.vue';
import MenuLateral from '@/components/MenuLateral.vue';
import AlertBanner from '@/components/AlertBanner.vue';
import { computed, ref, onMounted, onUnmounted } from 'vue';
import axios from "@/plugins/axios";


const route = useRoute();
const layout = computed(() => {
  return route.meta.layout || null;
});

const isServiceDown = ref(false);

const checkServiceStatus = async () => {
  try {
    await axios.get('/api/ping');
    isServiceDown.value = false;
  } catch (error) {
    isServiceDown.value = true;
  }
};

let intervalId: ReturnType<typeof setInterval>;

onMounted(() => {
  checkServiceStatus();
  intervalId = setInterval(checkServiceStatus, 10000);
});

onUnmounted(() => {
  clearInterval(intervalId);
   return route.meta.layout || null;
});
</script>

<template>
  <component :is="layout || 'div'">
    <template v-if="!layout"> 
      <Header></Header>
      <AlertBanner :show="isServiceDown" />
      <div class="container-fluid">
        <div class="row">
          <div class="col-md-3 col-lg-2 col-sm-3 col-xs-3 menu-lateral">
            <MenuLateral></MenuLateral>
          </div>
          <div class="col-md-9 col-lg-10 col-sm-9 col-xs-9 main-container" id="main-container">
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