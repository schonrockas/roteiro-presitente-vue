import {useEstadoEdicaoSimultanea} from './useEstadoEdicaoSimultanea';
import {computed, Ref} from 'vue';
import WebSocketService from '@/services/websocketService';
import Roteiro from '@/views/roteiro/domain/roteiro';
import {TipoProcedimental} from '@/views/ordemDia/types/Procedimental';

const {emEdicao, contador, adicionarMensagemEdicaoProcedimentais} = useEstadoEdicaoSimultanea();

export type AtualizacaoProcedimentalMessage = {
    sessionId: string;
    indexSessao: number;
    indexSubsessao: number;
    indexProposicao: number;
    indexProcedimental: number;
    tipoProcedimental: string;
    codRoteiroProcedimental: string;
    campoValor: Record<string, string>;
}

export function useProcedimentalWs(roteiro: Roteiro, sessionId: Ref<String>){
    const topicoProcedimental = computed(
        () => `roteiroPresidente/${roteiro.codRoteiroPresidente}/procedimentais/atualizar`
      );

    const enviarAtualizacaoProcedimental = (message: AtualizacaoProcedimentalMessage) => {
        if(roteiro.codRoteiroPresidente){
          WebSocketService
          .sendMessage(topicoProcedimental.value, message);
        }
      }
      
    const handleMensagemProcedimental = (message: AtualizacaoProcedimentalMessage) => {
        if(message.sessionId !== sessionId.value){
            contador.value = 0;
            emEdicao.value = true;
            const proposicao = roteiro.ordemDia[message.indexSessao].subsessao
                                        [message.indexSubsessao].proposicoes
                                        [message.indexProposicao];

            if(message.tipoProcedimental === TipoProcedimental.DESTAQUE && proposicao.procedimentais){
                const procedimental = proposicao.procedimentais[TipoProcedimental.DESTAQUE][message.indexProcedimental];
                if(!procedimental) return;
                let key = Object.keys(message.campoValor);
                for(let k of key){
                    procedimental.roteiro[k] = message.campoValor[k];
                    adicionarMensagemEdicaoProcedimentais(message.sessionId, procedimental.roteiro.uuid, k);
                }
            }
            else if(proposicao.roteiro.roteirosProcedimentais){
                const roteirosProcedimentai = proposicao.roteiro.roteirosProcedimentais[message.tipoProcedimental];
                let key = Object.keys(message.campoValor);
                for(let k of key){
                    roteirosProcedimentai[k] = message.campoValor[k];
                    adicionarMensagemEdicaoProcedimentais(message.sessionId, message.codRoteiroProcedimental, k);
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