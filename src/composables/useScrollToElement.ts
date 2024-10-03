import { useRoteiroStore } from "@/stores/useRoteiroStore";
import { nextTick } from "vue";


export function useScrollToElement() {
    const store = useRoteiroStore();

    const scrollToElement = async (elementId: string | undefined, isAnimate = true) => {
        if (elementId) {

            let codigoProposicao = elementId.split("-")[2];  
            let idCampo;

            if (elementId.includes('proposicao')) {
                store.alterarVisibilidadeMenuLateral(codigoProposicao, true);
                await nextTick();
            }

            if(elementId.includes('proc')){
                await nextTick();
            }
            if(elementId.includes('encaminhamento')){
                await nextTick();
            }

            if (elementId.includes('procedimental')) {
                store.alterarVisibilidadeMenuLateral(codigoProposicao, true);

                if (elementId.includes('votacaoNominal')) {
                    idCampo ='procedimental-votacao-nominal-retirada-pauta-' + codigoProposicao;
                    store.alterarVisibilidadeMenuLateral(idCampo, true);  
                    if(elementId.includes('itemProcedimentalEnc')){
                        elementId = `encaminhamento-votacao-nominal-retirada-pauta-` + codigoProposicao
                    } else if(elementId.includes('itemProcedimentalVot')){
                        elementId = `votacao-votacao-nominal-retirada-pauta-` + codigoProposicao
                    }else{
                        elementId = idCampo;   
                    }
                               
                    await nextTick();
                }else{
                    codigoProposicao = elementId.split("-")[2]; 
                }
                if (elementId?.includes('retiradaPauta')) {
                    idCampo = 'procedimental-retirada-pauta-' + codigoProposicao;
                    store.alterarVisibilidadeMenuLateral(idCampo, true);  
                    
                    if(elementId.includes('itemProcedimentalEnc')){
                        elementId = `encaminhamento-retirada-pauta-` + codigoProposicao
                    } else if(elementId.includes('itemProcedimentalVot')){
                        elementId = `votacao-retirada-pauta-` + codigoProposicao
                    }else{
                        elementId = idCampo;   
                    }             
                    await nextTick();
                }
                if(!idCampo){
                    const elementParts = elementId?.split("-");
                    elementId = elementParts?.slice(3).join("-");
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