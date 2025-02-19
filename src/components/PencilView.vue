
<script setup lang="ts">
</script>

<template>
  <i
    class="fas fa-pencil-alt editing pencil-icon d-none pulse"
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
