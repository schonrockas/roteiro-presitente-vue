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
        `[menu-id='anchor-${elementId}']`
      ) as HTMLElement | null;
    } else {
      element = document.getElementById(elementId);
    }

    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "nearest",
      });

      element.focus?.();

      if (isAnimate) {
        const parent = element.parentElement?.parentElement;
        if (parent) {
          parent.classList.add("highlight-animate");
          setTimeout(() => {
            parent.classList.remove("highlight-animate");
          }, 1600);
        }
      }
    }
  };

  return {
    scrollToElement,
    scrollToElementV2,
  };
}
