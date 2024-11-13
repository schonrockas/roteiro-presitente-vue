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
            if (elementId.includes('destaque')) {
                codigoProposicao = elementId.split("-")[1]; 
                store.alterarVisibilidadeMenuLateral(codigoProposicao, true);      
                if(elementId.includes('itemProcedimentalEnc')){
                    const elementParts = elementId?.split("-");
                    elementId = `encaminhamento-`+ elementParts?.slice(2).join("-");
                    idCampo = elementId;
                }else if(elementId.includes('itemProcedimentalVot')){
                        const elementParts = elementId?.split("-");
                        elementId = `votacao-`+ elementParts?.slice(2).join("-");
                        idCampo = elementId;
                }else if(elementId.includes('itemProcedimentalAnun')){
                    const elementParts = elementId?.split("-");
                    elementId = `anuncio-`+ elementParts?.slice(2).join("-");
                    idCampo = elementId;
            }else if(elementId.includes('orientacaoBancada')){
                const elementParts = elementId?.split("-");
                elementId = `orientacaoBancada-`+ elementParts?.slice(2).join("-");
                idCampo = elementId;
        }else{          
                    const elementParts = elementId?.split("-");
                    elementId = elementParts?.slice(2).join("-");
                    idCampo = elementId;
                    await nextTick();
                }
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
                    }else if(elementId.includes('orientacaoBancada')){
                        elementId = `orientacaoBancada-votacao-nominal-retirada-pauta-` + codigoProposicao
                    }else if(elementId.includes('itemProcedimentalAnunc')){
                        elementId = `anuncio-votacao-nominal-retirada-pauta-` + codigoProposicao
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
                    }else if(elementId.includes('orientacaoBancada')){
                        elementId = `orientacaoBancada-retirada-pauta-` + codigoProposicao
                    }else if(elementId.includes('itemProcedimentalAnunc')){
                        elementId = `anuncio-retirada-pauta-` + codigoProposicao
                    }else{
                        elementId = idCampo;   
                    }             
                    await nextTick();
                }

                if(elementId?.includes('adiamentoDiscussao')){
                    idCampo = 'procedimental-adiamento-' + codigoProposicao;
                    store.alterarVisibilidadeMenuLateral(idCampo, true);  
                    
                    if(elementId.includes('itemProcedimentalEnc')){
                        elementId = `encaminhamento-adiamento-` + codigoProposicao
                    } else if(elementId.includes('itemProcedimentalVot')){
                        elementId = `votacao-adiamento-` + codigoProposicao
                    }else if(elementId.includes('orientacaoBancada')){
                        elementId = `orientacaoBancada-adiamento-` + codigoProposicao
                    }else if(elementId.includes('itemProcedimentalAnunc')){
                        elementId = `anuncio-adiamento-` + codigoProposicao
                    }else{
                        elementId = idCampo;   
                    }             
                    await nextTick();
                }

                if(elementId?.includes('nominalAdiamento')){
                    idCampo = 'procedimental-votacao-nominal-adiamento-discussao-' + codigoProposicao;
                    store.alterarVisibilidadeMenuLateral(idCampo, true);  
                    
                    if(elementId.includes('itemProcedimentalEnc')){
                        elementId = `encaminhamento-votacao-nominal-adiamento-discussao-` + codigoProposicao
                    } else if(elementId.includes('itemProcedimentalVot')){
                        elementId = `votacao-votacao-nominal-adiamento-discussao-` + codigoProposicao
                    }else if(elementId.includes('orientacaoBancada')){
                        elementId = `orientacaoBancada-votacao-nominal-retirada-pauta-` + codigoProposicao
                    }else if(elementId.includes('itemProcedimentalAnunc')){
                        elementId = `anuncio-votacao-nominal-retirada-pauta-` + codigoProposicao
                    }else{
                        elementId = idCampo;   
                    }             
                    await nextTick();
                }

                if(elementId?.includes('adiVot')){
                    idCampo = 'procedimental-votacao-nominal-adiamento-votacao-' + codigoProposicao;
                    store.alterarVisibilidadeMenuLateral(idCampo, true);  
                    
                    if(elementId.includes('itemProcedimentalEnc')){
                        elementId = `encaminhamento-votacao-nominal-adiamento-votacao-` + codigoProposicao
                    } else if(elementId.includes('itemProcedimentalVot')){
                        elementId = `votacao-votacao-nominal-adiamento-votacao-` + codigoProposicao
                    }else if(elementId.includes('orientacaoBancada')){
                        elementId = `orientacaoBancada-votacao-nominal-retirada-pauta-` + codigoProposicao
                    }else if(elementId.includes('itemProcedimentalAnunc')){
                        elementId = `anuncio-votacao-nominal-retirada-pauta-` + codigoProposicao
                    }else{
                        elementId = idCampo;   
                    }             
                    await nextTick();
                }
                if(elementId?.includes('adiamentoVotacao')){
                    idCampo = 'procedimental-adiamentoVotacao-' + codigoProposicao;
                    store.alterarVisibilidadeMenuLateral(idCampo, true);  
                    
                    if(elementId.includes('itemProcedimentalEnc')){
                        elementId = `encaminhamento-adiamentoVotacao-` + codigoProposicao
                    } else if(elementId.includes('itemProcedimentalVot')){
                        elementId = `votacao-adiamentoVotacao-` + codigoProposicao
                    }else if(elementId.includes('orientacaoBancada')){
                        elementId = `orientacaoBancada-adiamentoVotacao-` + codigoProposicao
                    }else if(elementId.includes('itemProcedimentalAnunc')){
                        elementId = `anuncio-adiamentoVotacao-` + codigoProposicao
                    }else{
                        elementId = idCampo;   
                    }             
                    await nextTick();
                }

                if(elementId?.includes('votacaoNomi')){
                    idCampo = 'procedimental-votacaoNomi-' + codigoProposicao;
                    store.alterarVisibilidadeMenuLateral(idCampo, true);  
                    
                    if(elementId.includes('itemProcedimentalEnc')){
                        elementId = `encaminhamento-votacaoNomi-` + codigoProposicao
                    } else if(elementId.includes('itemProcedimentalVot')){
                        elementId = `votacao-votacaoNomi-` + codigoProposicao
                    }else if(elementId.includes('orientacaoBancada')){
                        elementId = `orientacaoBancada-votacaoNomi-` + codigoProposicao
                    }else if(elementId.includes('itemProcedimentalAnunc')){
                        elementId = `anuncio-votacaoNomi-` + codigoProposicao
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

            if(elementId?.includes('abertura')){
                elementId = 'abertura';
            }

            if(elementId?.includes('atas')){
                elementId = 'atas';
            }
            
            if(elementId?.includes('expediente')){
                elementId = 'expediente';
            }

            if(elementId?.includes('linkExpediente')){
                elementId = 'linkExpediente';
            }

            if(elementId?.includes('brevesComunicacoes')){
                elementId = 'brevesComunicacoes';
            }
            
            if(elementId?.includes('introducaoOrdemDia')){
                elementId = 'introducaoOrdemDia';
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