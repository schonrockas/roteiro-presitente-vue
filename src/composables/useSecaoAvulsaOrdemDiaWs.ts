import { useRoteiroStore } from "@/stores/useRoteiroStore";
import { useEstadoEdicaoSimultanea } from "./useEstadoEdicaoSimultanea";
import WebSocketService from '@/services/websocketService';
import { computed, Ref } from "vue";
import Roteiro from "@/models/roteiro";
const {emEdicao, contador, adicionarMensagemEdicaoOrdemDia} = useEstadoEdicaoSimultanea();

export function useSecaoAvulsaOrdemDiaWs(roteiro: Roteiro, sessionId: Ref<String>){
    
    const topicoSecaoAvulsaOrdemDia = computed(
        () => `roteiroPresidente/${roteiro.codRoteiroPresidente}/ordemDia/secaoAvulsa/atualizar`
      );
      
    const enviarAtualizacaoSecaoAvulsaOrdemDia = (msgSecaoAvulsaOrdemDia) => {
        if(roteiro.codRoteiroPresidente){
            WebSocketService.sendMessage(topicoSecaoAvulsaOrdemDia.value, msgSecaoAvulsaOrdemDia);
        }
      }
      
    const handleMensagemOrdemDiaSecaoAvulsa = (message) => {
        if(message.sessionId !== sessionId.value){
            contador.value = 0;
            emEdicao.value = true;
            const proposicao = roteiro.ordemDia[message.indexSessao].subsessao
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
        topicoSecaoAvulsaOrdemDia,
        enviarAtualizacaoSecaoAvulsaOrdemDia,
        handleMensagemOrdemDiaSecaoAvulsa
    }
}