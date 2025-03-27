<script setup lang="ts">
import {computed, onMounted, watch} from 'vue';
import {useMenuControlStore} from '@/stores/useMenuControlStore';

const props = defineProps<{
  enabledCollapse: boolean;
  isApresentando?: boolean;
  abrirCollapse?: boolean;
  id: string;
}>();

const menuControlStore = useMenuControlStore();

const isCollapsed = computed(() => menuControlStore.isCollapsed(props.id));

const isShowBorderEditing = computed(() => {
  return menuControlStore.showEditingStates[props.id] ?? false;
});

// const isEyeDisabled = computed(() => !menuControlStore.isVisible(props.id));
const isEyeDisabled = computed(() => props.abrirCollapse ?? false);


const toggleCollapse = (): void => {
  menuControlStore.toggleCollapse(props.id);
};

onMounted(() => {
  if (props.enabledCollapse) {
    menuControlStore.setCollapseState(props.id, true); // Começa fechado
  }
});

watch(
  () => props.abrirCollapse,
  (newValue) => {
    if (newValue !== undefined && props.enabledCollapse) {
      menuControlStore.setCollapseState(props.id, !newValue);
    }
  }
);
</script>

<template>
  <div
    :debug-id="props.id"
    :parent-link-id="props.id"
    :class="[
      isApresentando ? 'screen-sharing-div' : 'collapse-header',
      'container-menu',
      isShowBorderEditing ? 'border-editing' : '',
      !isEyeDisabled ? 'efeito-pulse' : '',
    ]"
  >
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
        :class="{collapsed: isCollapsed, expanded: !isCollapsed}"
        @click="toggleCollapse"
      >
        <span v-if="!isCollapsed">
          <font-awesome-icon icon="fas fa-chevron-up" />
        </span>
        <span v-else>
          <font-awesome-icon icon="fas fa-chevron-down" />
        </span>
      </button>
    </slot>
    <slot name="buttons" />
  </div>
  <div
    v-show="!isCollapsed"
    :class="[isApresentando ? 'screen-sharing-div' : 'collapse-text']"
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
  /* cursor: pointer; */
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

.efeito-pulse:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
}
</style>
