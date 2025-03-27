import {defineStore} from 'pinia';
import {ref} from 'vue';

export const useMenuControlStore = defineStore('menuControl', () => {
  const collapseStates = ref<Record<string, boolean>>({});
  const showEditingStates = ref<Record<string, boolean>>({});
  // const visibilityStates = ref<Record<string, boolean>>({});
  const disabledLinkMenuItemStates = ref<Record<string, boolean>>({});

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
    collapseStates.value[id] = state ?? false;
  };  

  const searchCollapseState = (id: string, state: boolean): void => {
    for (const key in collapseStates.value) {
      if (key === id) {
        collapseStates.value[key] = state;
      }
    }
  };
  
  const setShowEditingIcon = (id : string | null, state: boolean): void => {
    //zera a lista de showEditingStates para evitar que mais de um item seja exibido ao mesmo tempo
    // o icone de editar é exibido em um item por vez
    showEditingStates.value = {};

    if (id) {
      showEditingStates.value[id] = state;
    }
  };

  // const updateSuccessorsVisibility = (id: string, state: boolean): void => {
  //   for (const key in visibilityStates.value) {
  //     if (key.includes(id)) {
  //       visibilityStates.value[key] = state;
  //     }
  //   }
  // };

  // const updateAntecessorVisibility = (id: string, state: boolean): void => {
    
  //   if(!state) return; // so habilita o pai se for enabled

  //   const niveis = id.split('@');

  //   if(niveis.length > 1){
  //     let concatenated = niveis[niveis.length - 1];
  //     visibilityStates.value[concatenated] = state;
  //     for (let i = niveis.length - 2; i >= 0; i--) {
  //       concatenated = `${niveis[i]}@${concatenated}`;
  //       visibilityStates.value[concatenated] = state;
  //     }
  //   }

  // }

  // const setVisibilityState = (id: string, state: boolean): void => {
  //   visibilityStates.value[id] = state;
  // };

  // const isVisible = (id: string): boolean => {
  //   return visibilityStates.value[id] ?? true;
  // };

  const setDisabledLinkMenuItemState = (id: string, state: boolean): void => {
    disabledLinkMenuItemStates.value[id] = state;
  };

  const isDisabledLinkMenuItem = (id: string): boolean => {
    return disabledLinkMenuItemStates.value[id] ?? false;
  };

  const openCollapseMenu = (id: string): void => {
    const niveis = id.split('@');

    if(niveis.length < 2) return;
  
    let concatenated = niveis[niveis.length - 1];
  
    searchCollapseState(concatenated, false);
  
    for (let i = niveis.length - 2; i >= 0; i--) {
      concatenated = `${niveis[i]}@${concatenated}`;
      searchCollapseState(concatenated, false);
    }
  };

  return {
    toggleCollapse,
    isCollapsed,
    setCollapseState,
    isShowEditingIconView,
    setShowEditingIcon,
    showEditingStates,
    searchCollapseState,
    // setVisibilityState,
    // isVisible,
    // updateSuccessorsVisibility,
    setDisabledLinkMenuItemState,
    isDisabledLinkMenuItem,
    // updateAntecessorVisibility,
    openCollapseMenu
  };
  
});
