import {computed, Ref} from 'vue';
import {useEstadoEdicaoSimultanea} from './useEstadoEdicaoSimultanea';
import WebSocketService from '@/services/websocketService';
import Roteiro from '@/views/roteiro/domain/roteiro';
import { SecaoRoteiro } from '@/core/secaoRoteiro';

const {emEdicao, contador, adicionarMensagemEdicaoOrdemDia} = useEstadoEdicaoSimultanea();

export type OrdemDoDiaMessage = {
    sessionId: string,
    indexSessao: number,
    indexSubsessao: number,
    indexProposicao: number,
    uuidSecaoRoteiro: string,
    valor: string

}

export function useOrdemDiaWs(roteiro: Roteiro, sessionId: Ref<String>){

    const topicoOrdemDia = computed(
        () => `roteiroPresidente/${roteiro?.codRoteiroPresidente}/ordemDia/atualizar`
    );

    const enviarAtualizacaoOrdemDia = (msgOrdemDia: OrdemDoDiaMessage) => {
        if(roteiro?.codRoteiroPresidente){
            WebSocketService.sendMessage(topicoOrdemDia.value, msgOrdemDia);
        }
    };
    
    const handleMensagemOrdemDia = (message: OrdemDoDiaMessage) => {
        if(message.sessionId !== sessionId.value){
            contador.value = 0;
            emEdicao.value = true;
            const roteiroProposicao = roteiro.roteiro.ordemDia[message.indexSessao].subsessao
                                            [message.indexSubsessao].proposicoes
                                            [message.indexProposicao].roteiro;

            const updateSecaoRoteiro = (secao: SecaoRoteiro | null) => {
                if (secao && secao.uuid === message.uuidSecaoRoteiro) {
                    secao.valor = message.valor;
                }
            };

            for (const key in roteiroProposicao) {
                if (roteiroProposicao.hasOwnProperty(key)) {
                    const value = roteiroProposicao[key];
                    if (roteiro.isSecaoRoteiro(value)) {
                        updateSecaoRoteiro(value);
                    }
                }
            }
            
            adicionarMensagemEdicaoOrdemDia(message.uuidSecaoRoteiro, message.sessionId);
        }
    };

    return {
        topicoOrdemDia,
        enviarAtualizacaoOrdemDia,
        handleMensagemOrdemDia
    }
      
}

