import { nextTick } from "vue";

export type ElementoMenu = {
  campo: string;
  codProposicao: string;
  idElemento: string;
};

export function useScrollToElement(): {
  scrollToElement: (
    elementId: string,
    isAnimate?: boolean,
    useMenuIdAttr?: boolean
  ) => Promise<void>;
} {
  const scrollToElement = async (
    elementId: string,
    isAnimate = false,
    useMenuIdAttr = false
  ): Promise<void> => {
    await nextTick();
    let element: HTMLElement | null = null;

    if (useMenuIdAttr) {
      // Busca usando atributo personalizado [menu-id='anchor-${id}']
      element = document.querySelector(
        `[menu-id='anchor-${elementId}']`
      ) as HTMLElement | null;
    } else {
      // Busca pelo id padrão
      element = document.getElementById(elementId);
    }

    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
        inline: 'nearest',
      });

      element.focus?.();

      if (isAnimate) {
        // Aplica animação na div-pai (2 níveis acima)
        const parent = element.parentElement?.parentElement;
        if (parent) {
          parent.classList.add('highlight-animate');
          setTimeout(() => {
            parent.classList.remove('highlight-animate');
          }, 1600);
        }
      }
    }
  };

  return {
    scrollToElement,
  };
}
