import {useEstadoEdicaoSimultanea} from './useEstadoEdicaoSimultanea';
import {computed, Ref} from 'vue';
import WebSocketService from '@/services/websocketService';
import Roteiro from '@/views/roteiro/domain/roteiro';
import {RoteiroProcedimental, TipoProcedimental} from '@/views/ordemDia/types/Procedimental';
import {SecaoRoteiro} from '@/core/secaoRoteiro';

const {emEdicao, contador, adicionarMensagemEdicaoOrdemDia} = useEstadoEdicaoSimultanea();

export type AtualizacaoProcedimentalMessage = {
    sessionId: string;
    indexSessao: number;
    indexSubsessao: number;
    indexProposicao: number;
    indexProcedimental: number;
    tipoProcedimental: string;
    uuidSecaoRoteiro: string;
    valor: string;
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

    const isSecaoRoteiro = (value: any): value is SecaoRoteiro => {
        return value && typeof value === "object"
          && "uuid" in value
          && "valor" in value
          && "isVisivel" in value;
    }

    const atualizarCampoRoteiro = (sessionId: string,uuidSecaoRoteiro: string, roteiroProcedimental: RoteiroProcedimental, novoValor: string) => {
        Object.keys(roteiroProcedimental).forEach(k => {

            const value = roteiroProcedimental[k];

            if(isSecaoRoteiro(value) && value.uuid === uuidSecaoRoteiro) {
                value.valor = novoValor;
                adicionarMensagemEdicaoOrdemDia(value.uuid, sessionId);
            }
        });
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
                atualizarCampoRoteiro(message.sessionId, message.uuidSecaoRoteiro, procedimental.roteiro, message.valor);


            }
            else if(proposicao.roteiro.roteirosProcedimentais){
                const roteirosProcedimental = proposicao.roteiro.roteirosProcedimentais[message.tipoProcedimental];
                atualizarCampoRoteiro(message.sessionId, message.uuidSecaoRoteiro, roteirosProcedimental, message.valor);

            }
        }
    }

    return {
        topicoProcedimental,
        enviarAtualizacaoProcedimental,
        handleMensagemProcedimental
    }
}