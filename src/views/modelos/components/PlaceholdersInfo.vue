<script setup lang="ts">
import PlaceholdersTable from './PlaceholdersTable.vue';
import {Placeholder} from '../domain/ProposicaoPlaceholders';

defineProps<{
  placeholders: Placeholder[];
}>();
</script>

<template>
  <div class="placeholders-container">
    <div class="row mb-3">
      <div class="col-12">
        <font-awesome-icon
          id="tooltip-icon"
          :icon="['fas', 'circle-question']"
          class="me-2"
        />
        <span class="text-muted">
          Para que as informações sejam substituídas dinamicamente, os seguintes
          placeholders devem ser utilizados:
        </span>
      </div>
    </div>
    <div class="row">
      <div class="col-12">
        <div class="table-container">
          <PlaceholdersTable :placeholder="placeholders" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.placeholders-container {
  width: 100%;
}

.table-container {
  max-width: 100%;
  overflow-x: auto;
}
</style>
