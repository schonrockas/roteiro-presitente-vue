import { useEstadoEdicaoSimultanea } from "./useEstadoEdicaoSimultanea";
import { computed, Ref } from "vue";
import WebSocketService from '@/services/websocketService';
import Roteiro from "@/models/roteiro";

const {emEdicao, contador, adicionarMensagemEdicaoProcedimentais} = useEstadoEdicaoSimultanea();

export function useProcedimentalWs(roteiro: Roteiro, sessionId: Ref<String>){
    const topicoProcedimental = computed(
        () => `roteiroPresidente/${roteiro.codRoteiroPresidente}/procedimentais/atualizar`
      );

    const enviarAtualizacaoProcedimental = (message) => {
        if(roteiro.codRoteiroPresidente){
          WebSocketService
          .sendMessage(topicoProcedimental.value, message);
        }
      }
      
    const handleMensagemProcedimental = (message) => {
        if(message.sessionId !== sessionId.value){
            contador.value = 0;
            emEdicao.value = true;
            const proposicao = roteiro.ordemDia[message.indexSessao].subsessao
                                        [message.indexSubsessao].proposicoes
                                        [message.indexProposicao];
            if(proposicao.procedimentais){
            const procedimental = proposicao.procedimentais[message.tipoProcedimental][message.indexProcedimental];
            let key = Object.keys(message.campoValor);
            for(let k of key){
                procedimental.roteiro[k] = message.campoValor[k];
                adicionarMensagemEdicaoProcedimentais(message.sessionId, 
                procedimental.codArquivoAutenticado, k);
            }
            }
        }
    }

    return {
        topicoProcedimental,
        enviarAtualizacaoProcedimental,
        handleMensagemProcedimental
    }
}