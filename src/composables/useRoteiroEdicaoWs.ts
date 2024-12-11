import Roteiro from '@/views/roteiro/domain/roteiro';
import {computed, Ref} from 'vue';
import {useEstadoEdicaoSimultanea} from './useEstadoEdicaoSimultanea';
import WebSocketService from '@/services/websocketService';

const {emEdicao, contador, adicionarMensagemEdicaoRoteiro} = useEstadoEdicaoSimultanea();

export type CampoRoteiroMessage = {
    sessionId: string;
    uuidSecaoRoteiro: string;
    valor: string;
}

export function useRoteiroEdicaoWs(roteiro: Roteiro, sessionId: Ref<string>){

    const topicoRoteiroCampo = computed(
        () => `roteiroPresidente/${roteiro?.codRoteiroPresidente}/atualizar`
    );
    
    const enviarAtualizacaoCampo = (idCampo: string | undefined, valorCampo: string | undefined) => {
        if(roteiro?.codRoteiroPresidente && idCampo !== undefined && idCampo !== null){
            WebSocketService.sendMessage(topicoRoteiroCampo.value,
                    {uuidSecaoRoteiro: idCampo, valor: valorCampo});
        }
    };

    const enviarAtualizacaoMotivoCancelamento = (valor: string | undefined) => {
        if(valor){
            WebSocketService.sendMessage(topicoRoteiroCampo.value,
                {motivoCancelamento: valor});
        }
    }
      
    
    const handleMensagemRoteiro = (message) => {
        if(message.sessionId !== sessionId.value){
            contador.value = 0;
            emEdicao.value = true;
            roteiro.atualizarSecaoRoteiro(message.uuidSecaoRoteiro, message.valor);
            adicionarMensagemEdicaoRoteiro(message.uuidSecaoRoteiro, message.sessionId);
        }
    };

    return {
        topicoRoteiroCampo,
        enviarAtualizacaoCampo,
        enviarAtualizacaoMotivoCancelamento,
        handleMensagemRoteiro
    }


}