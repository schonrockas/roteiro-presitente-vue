import { useRoteiroStore } from "@/stores/useRoteiroStore";
import WebSocketService from '@/services/websocketService';
import { computed, Ref } from "vue";
import { useEstadoEdicaoSimultanea } from "./useEstadoEdicaoSimultanea";
import Roteiro from "@/models/roteiro";

const {emEdicao, contador, adicionarMensagemEdicaoRoteiro} = useEstadoEdicaoSimultanea();

export function useSecaoAvulsaWs(roteiro: Roteiro, sessionId: Ref<string>){
    const topicoSecaoAvulsa = computed(
        () => `roteiroPresidente/${roteiro?.codRoteiroPresidente}/secaoAvulsa/atualizar`
      );
      
    const enviarAtualizacaoSecaoAvulsa = (codigoSecao: string) => {
        if(roteiro?.codRoteiroPresidente){
            WebSocketService.sendMessage(topicoSecaoAvulsa.value, {codigoSecao, 
            titulo: roteiro?.secaoAvulsa[codigoSecao].titulo, 
            valor: roteiro?.secaoAvulsa[codigoSecao].valor});
        }
      }
      
    const handleMensagemSecaoAvulsa = (message) => {
        if(message.sessionId !== sessionId.value){
            contador.value = 0;
            emEdicao.value = true;
            roteiro.secaoAvulsa[message.codigoSecao].titulo = message.titulo;
            roteiro.secaoAvulsa[message.codigoSecao].valor = message.valor;
            adicionarMensagemEdicaoRoteiro(message.codigoSecao, message.sessionId);
        }
    }

    return {
        enviarAtualizacaoSecaoAvulsa,
        handleMensagemSecaoAvulsa
    }
}
