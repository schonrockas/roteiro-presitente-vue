import { useRoteiroStore } from "@/stores/useRoteiroStore";
import { nextTick } from "vue";


export function useScrollToElement() {
    const store = useRoteiroStore();

    const scrollToElement = async (elementId: string | undefined, isAnimate = true) => {
        if (elementId) {

            const codigoProposicao = elementId.split("-")[2];  
         
            if (elementId.includes('proposicao')) {
                store.alterarVisibilidadeMenuLateral(codigoProposicao, true);
                await nextTick();
            }

            if(elementId.includes('proc')){
                await nextTick();
            }

            if (elementId.includes('procedimental')) {
                store.alterarVisibilidadeMenuLateral(codigoProposicao, true);

                if (elementId.includes('dadosProcedimentais')) {
                    store.alterarVisibilidadeMenuLateral('proc-encaminhamento-3087daac-d802-43bc-b686-6eab5d193650', true);                
                    await nextTick();
                }else{
                    const elementParts = elementId.split("-");
                    elementId = elementParts.slice(3).join("-");
                    await nextTick();
                }
            }

           
            
      
            const element = document.getElementById(elementId);

            if (element) {
                setTimeout(() => {
                    element.scrollIntoView({ behavior: 'smooth' });
                    if(isAnimate){
                        element.classList.add('animate__animated', 'animate__shakeY');
                    }
                }, 500);
                setTimeout(() => {
                    if(isAnimate){
                     element.classList.remove('animate__animated', 'animate__shakeY');
                    }
                }, 6000);
            }
        }
      };

    return {
        scrollToElement
    }
}