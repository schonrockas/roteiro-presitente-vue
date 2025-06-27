<script setup lang="ts">
import {ref} from 'vue';
import {Placeholder} from '../types';
import PlaceholdersTable from './PlaceholdersTable.vue';

interface PlaceholdersInfoProps {
  placeholders: Placeholder[];
  title?: string;
  description?: string;
}

withDefaults(defineProps<PlaceholdersInfoProps>(), {
  title: 'Placeholders',
  description: 'Utilize estes placeholders para preenchimento automático de informações:'
});

const isCollapsed = ref(false);

const toggleCollapse = (): void => {
  isCollapsed.value = !isCollapsed.value;
};
</script>

<template>
  <!-- Floating Placeholders Panel -->
  <div
    class="floating-placeholders-panel"
    :class="{collapsed: isCollapsed}"
  >
    <!-- Collapse Button -->
    <div class="collapse-button-container">
      <button
        class="collapse-button"
        :title="isCollapsed ? 'Expandir painel' : 'Recolher painel'"
        @click="toggleCollapse"
      >
        <font-awesome-icon
          :icon="[
            'fas',
            isCollapsed ? 'chevron-left' : 'chevron-right',
          ]"
        />
      </button>
    </div>

    <!-- Panel Header -->
    <div class="panel-header">
      <h6 class="mb-0">
        <font-awesome-icon
          :icon="['fas', 'circle-info']"
          class="me-2"
        />
        {{ title }}
      </h6>
    </div>

    <!-- Panel Content -->
    <div
      v-show="!isCollapsed"
      class="panel-content"
    >
      <div class="placeholders-container">
        <div class="mb-3 placeholders-header">
          <span>{{ description }}</span>
        </div>
        <PlaceholdersTable :placeholder="placeholders" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.floating-placeholders-panel {
  position: fixed;
  top: 50%;
  transform: translateY(-50%);
  right: 0;
  width: 360px;
  max-height: 80vh;
  background: white;
  border-radius: 8px 0 0 8px;
  box-shadow: -2px 0 10px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  transition: transform 0.3s ease;
  display: flex;
  flex-direction: column;
  border: 1px solid #dee2e6;
}

.floating-placeholders-panel.collapsed {
  transform: translateX(calc(100% - 40px)) translateY(-50%);
}

/* Collapse Button */
.collapse-button-container {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateX(-50%) translateY(-50%);
  z-index: 1010;
}

.collapse-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: #007bff;
  color: white;
  border: none;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
  cursor: pointer;
  transition: background-color 0.2s;
}

.collapse-button:hover {
  background-color: #0069d9;
}

/* Panel Header */
.panel-header {
  padding: 16px;
  border-bottom: 1px solid #dee2e6;
  background: #f8f9fa;
  border-radius: 8px 8px 0 0;
  color: #495057;
}

/* Panel Content */
.panel-content {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
}

.placeholders-container {
  width: 100%;
}

.placeholders-header {
  font-size: 0.9rem;
  color: #6c757d;
  display: flex;
  align-items: center;
}

/* Responsive adjustments */
@media (max-width: 1400px) {
  .floating-placeholders-panel {
    width: 330px;
  }
}

@media (max-width: 1200px) {
  .floating-placeholders-panel {
    position: relative;
    top: auto;
    right: auto;
    width: 100%;
    max-height: none;
    margin-top: 2rem;
    transform: none;
    border-radius: 8px;
  }

  .floating-placeholders-panel.collapsed {
    transform: none;
  }

  .collapse-button-container {
    display: none;
  }
}

@media (max-width: 992px) {
  .floating-placeholders-panel {
    width: 100%;
  }
}
</style>
