export type ElementoMenu = {
  campo: string;
  codProposicao: string;
  idElemento: string;
};

export function useScrollToElement(): {
  scrollToElement: (elementId: string, isAnimate?: boolean) => Promise<void>;
} {
  const scrollToElement = async (
    elementId: string,
    isAnimate = true
  ): Promise<void> => {
    const element = document.getElementById(elementId);

    if (element) {
      setTimeout(() => {
        element.scrollIntoView({behavior: 'smooth'});
        if (isAnimate) {
          element.classList.add('animate__animated', 'animate__shakeY');
        }
      }, 500);
      setTimeout(() => {
        if (isAnimate) {
          element.classList.remove('animate__animated', 'animate__shakeY');
        }
      }, 6000);
    }
  };

  return {
    scrollToElement,
  };
}
