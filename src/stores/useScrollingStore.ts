import {defineStore} from 'pinia';
import {ref} from 'vue';

export const useScrollingStore = defineStore('scrolling', () => {
  const scrolledElement = ref('');

  const setScrolledElement = (uuid: string): void => {
    scrolledElement.value = uuid;
  };

  const $reset = (): void => {
    scrolledElement.value = '';
  };

  const isIdSelected = (uuid: string): boolean => {
    return scrolledElement.value.includes(uuid);
  };

  return {
    scrolledElement,
    isIdSelected,
    setScrolledElement,
    $reset,
  };
});
