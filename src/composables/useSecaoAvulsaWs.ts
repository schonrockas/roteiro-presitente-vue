import { useRoteiroStore } from "@/stores/useRoteiroStore";
import WebSocketService from '@/services/websocketService';
import { computed } from "vue";
import { useEstadoEdicaoSimultanea } from "./useEstadoEdicaoSimultanea";

const store = useRoteiroStore();
const {emEdicao, contador, adicionarMensagemEdicaoRoteiro} = useEstadoEdicaoSimultanea();

export function useSecaoAvulsaWs(){
    const topicoSecaoAvulsa = computed(
        () => `roteiroPresidente/${store.roteiroEmEdicao.codRoteiroPresidente}/secaoAvulsa/atualizar`
      );
      
    const enviarAtualizacaoSecaoAvulsa = (codigoSecao: string) => {
        if(store.roteiroEmEdicao.codRoteiroPresidente){
            WebSocketService.sendMessage(topicoSecaoAvulsa.value, {codigoSecao, 
            titulo: store.roteiroEmEdicao.secaoAvulsa[codigoSecao].titulo, 
            valor: store.roteiroEmEdicao.secaoAvulsa[codigoSecao].valor});
        }
      }
      
    const handleMensagemSecaoAvulsa = (message) => {
        if(message.sessionId !== store.sessionId){
            contador.value = 0;
            emEdicao.value = true;
            store.roteiroEmEdicao.secaoAvulsa[message.codigoSecao].titulo = message.titulo;
            store.roteiroEmEdicao.secaoAvulsa[message.codigoSecao].valor = message.valor;
            adicionarMensagemEdicaoRoteiro(message.codigoSecao, message.sessionId);
        }
    }

    return {
        enviarAtualizacaoSecaoAvulsa,
        handleMensagemSecaoAvulsa
    }
}
