import {defineStore} from 'pinia';
import {ref} from 'vue';

export const useMenuControlStore = defineStore('menuControl', () => {
  const campoEditado = ref<string | null>(null);
  const abrirCollapse = ref<boolean>(false);
  const collapseStates = ref<Record<string, boolean>>({});
  const showEditingStates = ref<Record<string, boolean>>({});

  const emitirAbrirCollapse = (): void => {
    abrirCollapse.value = !abrirCollapse.value;
  };

  const toggleCollapse = (id: string): void => {
    collapseStates.value[id] = !collapseStates.value[id];
  };
  
  const isCollapsed = (id: string): boolean => {
    return collapseStates.value[id] ?? true; // Se não existir, assume fechado
  };  
  
  const isShowEditingIconView = (id: string): boolean => {
    return Object.prototype.hasOwnProperty.call(showEditingStates.value, id) ? showEditingStates.value[id] : false;
  }
  
  const setCollapseState = (id: string, state: boolean): void => {
    collapseStates.value[id] = state;
  };  
  
  const setShowEditing = (id: string, state: boolean): void => {
    Object.keys(showEditingStates.value).forEach((key) => {
      showEditingStates.value[key] = false;
    });
    showEditingStates.value[id] = state;
  };
  
  
  return {
    campoEditado,
    abrirCollapse,
    emitirAbrirCollapse,
    toggleCollapse,
    isCollapsed,
    setCollapseState,
    isShowEditingIconView,
    setShowEditing,
    showEditingStates
  };
  
});
