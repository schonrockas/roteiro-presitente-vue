import { computed, Ref } from "vue";
import { useEstadoEdicaoSimultanea } from "./useEstadoEdicaoSimultanea";
import WebSocketService from '@/services/websocketService';
import Roteiro from "@/models/roteiro";

const {emEdicao, contador, adicionarMensagemEdicaoOrdemDia} = useEstadoEdicaoSimultanea();

export function useOrdemDiaWs(roteiro: Roteiro, sessionId: Ref<String>){

    const topicoOrdemDia = computed(
        () => `roteiroPresidente/${roteiro?.codRoteiroPresidente}/ordemDia/atualizar`
    );

    const enviarAtualizacaoOrdemDia = (msgOrdemDia) => {
        if(roteiro?.codRoteiroPresidente){
            WebSocketService.sendMessage(topicoOrdemDia.value, msgOrdemDia);
        }
    };
    
    const handleMensagemOrdemDia = (message) => {
        if(message.sessionId !== sessionId.value){
            contador.value = 0;
            emEdicao.value = true;
            let key = Object.keys(message.campoValor);
            for(let k of key){
                roteiro.ordemDia[message.indexSessao].subsessao
                                            [message.indexSubsessao].proposicoes
                                            [message.indexProposicao].roteiro
                                            [k] = message.campoValor[k];
                adicionarMensagemEdicaoOrdemDia(k, message);
            }
        }
    };

    return {
        topicoOrdemDia,
        enviarAtualizacaoOrdemDia,
        handleMensagemOrdemDia
    }
      
}

