<script setup lang="ts">
import {Placeholder} from '../types';
import PlaceholdersTable from './PlaceholdersTable.vue';

defineProps<{
  placeholders: Placeholder[];
}>();
</script>

<template>
  <div class="placeholders-container">
    <div class="mb-3 placeholders-header">
      <font-awesome-icon
        :icon="['fas', 'circle-info']"
        class="me-2 text-primary"
      />
      <span>
        Utilize estes placeholders para preenchimento automático de informações
        na proposição:
      </span>
    </div>
    <PlaceholdersTable :placeholder="placeholders" />
  </div>
</template>

<style scoped>
.placeholders-container {
  width: 100%;
}

.placeholders-header {
  font-size: 0.9rem;
  color: #6c757d;
  display: flex;
  align-items: center;
}
</style>
