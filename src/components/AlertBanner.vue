<script setup lang="ts">
defineProps<{show: boolean}>();
</script>

<template>
  <div
    v-if="show"
    class="alert-banner"
  >
    <p>O serviço está fora do ar!</p>
  </div>
</template>

<style scoped>
.alert-banner {
  background-color: #f8d7da;
  color: #6a1a21;
  text-align: center;
  padding: 5px;
  top: 0;
  width: 100%;
  z-index: 1000;
  border-radius: 0 0 8px 8px;
  /* box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2); */
  border-color: #f5c2c7;
  transition: all 0.3s ease;
}

.alert-banner p {
  margin: 0;
  font-size: 1em;
  font-weight: bold;
}
</style>
