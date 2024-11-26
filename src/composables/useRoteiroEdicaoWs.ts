import Roteiro from '@/views/roteiro/domain/roteiro';
import {computed, Ref} from 'vue';
import {useEstadoEdicaoSimultanea} from './useEstadoEdicaoSimultanea';
import WebSocketService from '@/services/websocketService';

const {emEdicao, contador, adicionarMensagemEdicaoRoteiro} = useEstadoEdicaoSimultanea();

export function useRoteiroEdicaoWs(roteiro: Roteiro, sessionId: Ref<string>){

    const topicoRoteiroCampo = computed(
        () => `roteiroPresidente/${roteiro?.codRoteiroPresidente}/atualizar`
    );
    
    const enviarAtualizacaoCampo = (campo: string) => {
        if(roteiro?.codRoteiroPresidente){
            WebSocketService.sendMessage(topicoRoteiroCampo.value,
                    {[campo]: roteiro[campo]});
        }
    };

    const enviarAtualizacaoMotivoCancelamento = () => {
        WebSocketService.sendMessage(topicoRoteiroCampo.value,
            {motivoCancelamento: roteiro?.motivoCancelamento});
    }
      
    const handleMensagemRoteiro = (message) => {
        if(message.sessionId !== sessionId.value){
            let keys = Object.keys(message.campoValor);
            contador.value = 0;
            emEdicao.value = true;
            for(let k of keys){
                roteiro[k] = message.campoValor[k];
                adicionarMensagemEdicaoRoteiro(k, message.sessionId);
            }
        }
    };

    return {
        topicoRoteiroCampo,
        enviarAtualizacaoCampo,
        enviarAtualizacaoMotivoCancelamento,
        handleMensagemRoteiro
    }


}