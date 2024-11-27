import {computed, Ref} from 'vue';
import {useEstadoEdicaoSimultanea} from './useEstadoEdicaoSimultanea';
import WebSocketService from '@/services/websocketService';
import Roteiro from '@/views/roteiro/domain/roteiro';

const {emEdicao, contador, adicionarMensagemEdicaoOrdemDia} = useEstadoEdicaoSimultanea();

export type OrdemDoDiaMessage = {
    sessionId: string,
    indexSessao: number,
    indexSubsessao: number,
    indexProposicao: number,

}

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
                const secaoRoteiro = roteiro.ordemDia[message.indexSessao].subsessao
                                            [message.indexSubsessao].proposicoes
                                            [message.indexProposicao].roteiro
                                            [k];
                secaoRoteiro.valor = message.campoValor[k];
                adicionarMensagemEdicaoOrdemDia(secaoRoteiro.uuid, message.sessionId);
            }
        }
    };

    return {
        topicoOrdemDia,
        enviarAtualizacaoOrdemDia,
        handleMensagemOrdemDia
    }
      
}

