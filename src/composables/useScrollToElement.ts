import { nextTick } from "vue";

export type ElementoMenu = {
  campo: string;
  codProposicao: string;
  idElemento: string;
};

export function useScrollToElement(): {
  scrollToElement: (elementId: string, isAnimate?: boolean) => Promise<void>;
  scrollToElementV2: (
    elementId: string,
    isAnimate?: boolean,
    useMenuIdAttr?: boolean
  ) => Promise<void>;
  removeHighlightAnimation: (elementId: string) => void;
  removerAllHighlightAnimation: () => void;
} {
  const scrollToElement = async (
    elementId: string,
    isAnimate = true
  ): Promise<void> => {
    const element = document.getElementById(elementId);

    if (element) {
      setTimeout(() => {
        element.scrollIntoView({ behavior: "smooth" , block: "center" , inline: "nearest",});
        if (isAnimate) {
          element.classList.add("animate__animated", "animate__shakeY");
        }
      }, 500);
      setTimeout(() => {
        if (isAnimate) {
          element.classList.remove("animate__animated", "animate__shakeY");
        }
      }, 6000);
    }
  };

  const scrollToElementV2 = async (
    elementId: string,
    isAnimate = false,
    useMenuIdAttr = false
  ): Promise<void> => {
    await nextTick();
    let element: HTMLElement | null = null;

    if (useMenuIdAttr) {
      element = document.querySelector(
        `[parent-link-id='${elementId}']`
      ) as HTMLElement | null;
    }

    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "nearest",
      });

      element.focus?.();

      if (isAnimate) {
        if (element) {
          element.classList.add("highlight-animate");
        }
      }
    }
  };

  const removeHighlightAnimation = (elementId: string): void => {
    const element =
    document.querySelector(`[parent-link-id='${elementId}']`) as HTMLElement | null;
    if (element) {
      element.classList.remove("highlight-animate");
    }
  };

  const removerAllHighlightAnimation = (): void => {
    const elements = document.querySelectorAll(".highlight-animate");
    elements.forEach((element) => {
      element.classList.remove("highlight-animate");
    });
  };

  return {
    scrollToElement,
    scrollToElementV2,
    removeHighlightAnimation, 
    removerAllHighlightAnimation 
  };
}
