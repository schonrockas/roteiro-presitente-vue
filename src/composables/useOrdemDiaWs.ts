import { useRoteiroStore } from "@/stores/useRoteiroStore";
import { computed } from "vue";
import { useEstadoEdicaoSimultanea } from "./useEstadoEdicaoSimultanea";
import WebSocketService from '@/services/websocketService';

const store = useRoteiroStore();
const {emEdicao, contador, adicionarMensagemEdicaoOrdemDia} = useEstadoEdicaoSimultanea();

export function useOrdemDiaWs(){
    const topicoOrdemDia = computed(
        () => `roteiroPresidente/${store.roteiroEmEdicao.codRoteiroPresidente}/ordemDia/atualizar`
    );

    const enviarAtualizacaoOrdemDia = (msgOrdemDia) => {
        if(store.roteiroEmEdicao.codRoteiroPresidente){
            WebSocketService.sendMessage(topicoOrdemDia.value, msgOrdemDia);
        }
    };
    
    const handleMensagemOrdemDia = (message) => {
        if(message.sessionId !== store.sessionId){
        contador.value = 0;
        emEdicao.value = true;
        let key = Object.keys(message.campoValor);
        for(let k of key){
            store.roteiroEmEdicao.ordemDia[message.indexSessao].subsessao
                                        [message.indexSubsessao].proposicoes
                                        [message.indexProposicao].roteiro
                                        [k] = message.campoValor[k];
            adicionarMensagemEdicaoOrdemDia(k, message);
        }
        }
    };

    return {
        enviarAtualizacaoOrdemDia,
        handleMensagemOrdemDia
    }
      
}

