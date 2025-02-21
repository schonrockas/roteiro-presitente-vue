<script setup lang="ts">
import { useMenuControlStore } from '@/stores/useMenuControlStore';
import { computed } from 'vue';

const props = defineProps<{
  enabled: boolean | true;
  id: string;
}>();


const menuControlStore = useMenuControlStore();

const isShow = computed(() => {
  return menuControlStore.showEditingStates[props.id] ?? false;
});

// onMounted(() => {
//   menuControlStore.setShowEditingIcon(props.id, false);
// });

</script>

<template>
  <i
    v-show="isShow"
    :debug-id="props.id"
    class="fas fa-pencil-alt editing pencil-icon pulse"
  />
</template>

<style scoped>

.pencil-icon {
  margin-left: auto;
  margin-right: 7px;
  color: #86b7fe;
  /* animation: pulse-rotate 1.5s infinite; */
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.7;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes pulse-rotate {
  0% {
    transform: scale(1) rotate(0deg);
  }
  50% {
    transform: scale(1.1) rotate(5deg);
  }
  100% {
    transform: scale(1) rotate(0deg);
  }
}

</style>
