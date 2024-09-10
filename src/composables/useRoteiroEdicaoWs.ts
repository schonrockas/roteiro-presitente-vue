import Roteiro from "@/models/roteiro";
import { computed, onMounted, ref } from "vue";
import { useEstadoEdicaoSimultanea } from "./useEstadoEdicaoSimultanea";
import WebSocketService from '@/services/websocketService';
import { useRoteiroStore } from "@/stores/useRoteiroStore";

const {emEdicao, contador, adicionarMensagemEdicaoRoteiro} = useEstadoEdicaoSimultanea();
const store = useRoteiroStore();

export function useRoteiroEdicaoWs(){

    const topicoRoteiroCampo = computed(
        () => `roteiroPresidente/${store.roteiroEmEdicao.codRoteiroPresidente}/atualizar`
    );
    
    const enviarAtualizacaoCampo = (campo: string) => {
        if(store.roteiroEmEdicao.codRoteiroPresidente){
            WebSocketService.sendMessage(topicoRoteiroCampo.value,
                    {[campo]: store.roteiroEmEdicao[campo]});
        }
    };

    const enviarAtualizacaoMotivoCancelamento = () => {
        WebSocketService.sendMessage(topicoRoteiroCampo.value,
            {motivoCancelamento: store.roteiroEmEdicao.motivoCancelamento});
    }
      
    const handleMensagemRoteiro = (message) => {
        if(message.sessionId !== store.sessionId){
            let keys = Object.keys(message.campoValor);
            contador.value = 0;
            emEdicao.value = true;
            for(let k of keys){
                store.roteiroEmEdicao[k] = message.campoValor[k];
                adicionarMensagemEdicaoRoteiro(k, message.sessionId);
            }
        }
    };

    return {
        enviarAtualizacaoCampo,
        enviarAtualizacaoMotivoCancelamento,
        handleMensagemRoteiro
    }


}