<script setup lang="ts">
import { ref } from 'vue';

const props = defineProps<{
  enabledCollapse: boolean;
}>();

const isCollapsed = ref(true);

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};
</script>

<template>
  <div>
    <div class="collapse-header">
      <div class="left-content">
        <slot name="link-pai" v-if="enabledCollapse"></slot> 
        <slot v-if="!enabledCollapse"></slot>
      </div>
      <button class="btn btn-link toggle-button" @click="toggleCollapse" v-show="enabledCollapse">
        <span v-if="isCollapsed">
          <font-awesome-icon icon="fas fa-chevron-down" />
        </span>
        <span v-else>
          <font-awesome-icon icon="fas fa-chevron-up" />
        </span>
      </button>
    </div>
    <div v-if="!isCollapsed" class="collapse-content">
      <slot></slot>
    </div>
  </div>
</template>

<style scoped>
.collapse-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  background-color: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 5px;
  cursor: pointer;
}

.left-content {
  display: flex;
  align-items: center;
}

.icon-eye {
  margin-right: 10px;
}

.toggle-button {
  margin-left: auto; /* Alinha a setinha à direita */
  background: none;
  border: none;
  font-size: 1.2em;
  cursor: pointer;
}

.collapse-content {
  padding-left: 20px; /* Indentação para o conteúdo colapsado */
  margin-top: 10px;
}
</style>