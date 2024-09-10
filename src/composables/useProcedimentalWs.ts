import { useRoteiroStore } from "@/stores/useRoteiroStore";
import { useEstadoEdicaoSimultanea } from "./useEstadoEdicaoSimultanea";
import { computed } from "vue";
import WebSocketService from '@/services/websocketService';

const store = useRoteiroStore();
const {emEdicao, contador, adicionarMensagemEdicaoProcedimentais} = useEstadoEdicaoSimultanea();

export function useProcedimentalWs(){
    const topicoProcedimental = computed(
        () => `roteiroPresidente/${store.roteiroEmEdicao.codRoteiroPresidente}/procedimentais/atualizar`
      );

    const enviarAtualizacaoProcedimental = (message) => {
        if(store.roteiroEmEdicao.codRoteiroPresidente){
          WebSocketService
          .sendMessage(topicoProcedimental.value, message);
        }
      }
      
    const handleMensagemProcedimental = (message) => {
        if(message.sessionId !== store.sessionId){
            contador.value = 0;
            emEdicao.value = true;
            const proposicao = store.roteiroEmEdicao.ordemDia[message.indexSessao].subsessao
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
        enviarAtualizacaoProcedimental,
        handleMensagemProcedimental
    }
}