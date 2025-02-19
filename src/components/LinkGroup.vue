<script setup lang="ts">
import {ref, watch} from 'vue';

const props = defineProps<{
  enabledCollapse: boolean;
  isApresentando?: boolean;
  abrirCollapse?: boolean;
}>();

const isCollapsed = ref(true);

const toggleCollapse = (): void => {
  isCollapsed.value = !isCollapsed.value;
};

watch(
  () => props.abrirCollapse,
  (newValue) => {
    if (newValue !== undefined) {
      isCollapsed.value = !newValue;
    }
  }
);
</script>

<template>
  <div :class="[isApresentando ? 'screen-sharing-div' : 'collapse-header', 'container-menu']">
    <div>
      <slot
        v-if="enabledCollapse"
        name="link-pai"
      />
      <slot v-if="!enabledCollapse" />
    </div>
    <slot name="toggle-button">
      <button
        v-show="enabledCollapse"
        class="btn btn-link toggle-button button-colapse"
        :class="{'collapsed': isCollapsed, 'expanded': !isCollapsed}"
        @click="toggleCollapse"
      >
        <span v-if="isCollapsed">
          <font-awesome-icon icon="fas fa-chevron-down" />
        </span>
        <span v-else>
          <font-awesome-icon icon="fas fa-chevron-up" />
        </span>
      </button>
    </slot>    
    <slot name="buttons" />
  </div>
  <div 
    v-show="!isCollapsed"
    :class="{'screen-sharing-div': isApresentando, 'collapse-text': true}"
  >
    <slot />
  </div>
</template>

<style scoped>
.menu-item-apresentando {
  border: 2px solid #ff4d4d !important; /* Reddish border */
  border-radius: 5px !important;
  background-color: #ffe6e6 !important; /* Light red background */
}

.collapse-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  background-color: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 5px;
  cursor: pointer;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;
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
.collapse-header:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
}
.debug {
  border: 2px solid red;
}
</style>
