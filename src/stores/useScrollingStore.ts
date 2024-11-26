import {defineStore} from 'pinia';
import {ref} from 'vue';

export const useScrollingStore = defineStore('scrolling', () => {
  let scrolledElement =  ref("");

  const setScrolledElement = (uuid: string) => {
     scrolledElement.value = uuid;
  };

  const $reset = () => {
    scrolledElement.value = '';
  }

  const isIdSelected = (uuid: string) : boolean => {
    return scrolledElement.value.includes(uuid);
  }

  return {
    scrolledElement,
    isIdSelected,
    setScrolledElement
  }

});