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
    return showEditingStates.value[id] ?? true;
  };
  
  const setCollapseState = (id: string, state: boolean): void => {
    console.log('setCollapseState', id, state);
    collapseStates.value = { ...collapseStates.value, [id]: state };
  };  
  
  const setShowEditing = (id: string, state: boolean): void => {
    collapseStates.value = { ...showEditingStates.value, [id]: state };
  };
  
  return {
    campoEditado,
    abrirCollapse,
    emitirAbrirCollapse,
    toggleCollapse,
    isCollapsed,
    setCollapseState,
    isShowEditingIconView,
    setShowEditing
  };
  
});
