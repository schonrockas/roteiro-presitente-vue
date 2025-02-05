<template>
  <div class="empty-layout">
    <router-view />
  </div>
</template>
<style scoped>
.empty-layout {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  width: 100vw;
  background-color: #f8f9fa;
  margin: 0;
  padding: 0;
}
</style>
