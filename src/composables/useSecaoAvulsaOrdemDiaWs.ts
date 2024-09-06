import { useRoteiroStore } from "@/stores/useRoteiroStore";
import { useEstadoEdicaoSimultanea } from "./useEstadoEdicaoSimultanea";
import WebSocketService from '@/services/websocketService';
import { computed } from "vue";

const store = useRoteiroStore();
const {emEdicao, contador, adicionarMensagemEdicaoOrdemDia} = useEstadoEdicaoSimultanea();

export function useSecaoAvulsaOrdemDiaWs(){
    
    const topicoSecaoAvulsaOrdemDia = computed(
        () => `roteiroPresidente/${store.roteiroEmEdicao.codRoteiroPresidente}/ordemDia/secaoAvulsa/atualizar`
      );
      
    const enviarAtualizacaoSecaoAvulsaOrdemDia = (msgSecaoAvulsaOrdemDia) => {
        if(store.roteiroEmEdicao.codRoteiroPresidente){
            WebSocketService.sendMessage(topicoSecaoAvulsaOrdemDia.value, msgSecaoAvulsaOrdemDia);
        }
      }
      
    const handleMensagemOrdemDiaSecaoAvulsa = (message) => {
        if(message.sessionId !== store.sessionId){
            contador.value = 0;
            emEdicao.value = true;
            const proposicao = store.roteiroEmEdicao.ordemDia[message.indexSessao].subsessao
                                        [message.indexSubsessao].proposicoes
                                        [message.indexProposicao];
            if(proposicao.secaoAvulsa){
            proposicao.secaoAvulsa[message.codigoSecao].titulo = message.titulo;
            proposicao.secaoAvulsa[message.codigoSecao].valor = message.valor;
            adicionarMensagemEdicaoOrdemDia(message.codigoSecao, message);
            }
        }
    }

    return {
        enviarAtualizacaoSecaoAvulsaOrdemDia,
        handleMensagemOrdemDiaSecaoAvulsa
    }
}