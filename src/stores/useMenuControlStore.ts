import {defineStore} from 'pinia';
import {ref} from 'vue';

export const useMenuControlStore = defineStore('menuControl', () => {
  const campoEditado = ref<string | null>(null);
  const abrirCollapse = ref<boolean>(false);
  const collapseStates = ref<Record<string, boolean>>({});

  const emitirAbrirCollapse = (): void => {
    abrirCollapse.value = !abrirCollapse.value;
  };

  const emitirCampoEditado = (id: string): void => {
    campoEditado.value = id;
  };

  const toggleCollapse = (id: string): void => {
    collapseStates.value[id] = !collapseStates.value[id];
  };
  
  const isCollapsed = (id: string): boolean => {
    return collapseStates.value[id] ?? true; // Se não existir, assume fechado
  };
  
  const setCollapseState = (id: string, state: boolean): void => {
    collapseStates.value = { ...collapseStates.value, [id]: state };
  };
  
  return {
    campoEditado,
    abrirCollapse,
    emitirCampoEditado,
    emitirAbrirCollapse,
    toggleCollapse,
    isCollapsed,
    setCollapseState,
  };
  
});
