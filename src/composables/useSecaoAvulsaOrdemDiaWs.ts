import { useRoteiroStore } from "@/stores/useRoteiroStore";
import { useEstadoEdicaoSimultanea } from "./useEstadoEdicaoSimultanea";
import WebSocketService from '@/services/websocketService';
import { computed, Ref } from "vue";
import Roteiro from "@/models/roteiro";
import { TipoSecaoAvulsaOrdemDia } from '../models/roteiro';

export type SecaoAvulsaMessage = {
    codigoSecao:string;
    titulo:string;
    valor:string;
    sessionId:string;
    indexSessao:number;
    indexSubsessao:number;
    indexProposicao:number;
    tipoSecaoAvulsa:TipoSecaoAvulsaOrdemDia;
}

export type SecaoAvulsaExclusaoMessage = {
    indexSecao:number;
    sessionId:string;
    indexSessao:number;
    indexSubsessao:number;
    indexProposicao:number;
    tipoSecaoAvulsa:TipoSecaoAvulsaOrdemDia;
}

const {emEdicao, contador, adicionarMensagemEdicaoOrdemDia} = useEstadoEdicaoSimultanea();

export function useSecaoAvulsaOrdemDiaWs(roteiro: Roteiro, sessionId: Ref<String>){
    
    const topicoSecaoAvulsaOrdemDia = computed(
        () => `roteiroPresidente/${roteiro.codRoteiroPresidente}/ordemDia/secaoAvulsa/atualizar`
    );

    const topicoExclusaoSecaoAvulsaOrdemDia = computed(
        () => `roteiroPresidente/${roteiro.codRoteiroPresidente}/ordemDia/secaoAvulsa/excluir`
    );
      
    const enviarAtualizacaoSecaoAvulsaOrdemDia = (msgSecaoAvulsaOrdemDia: SecaoAvulsaMessage) => {
        if(roteiro.codRoteiroPresidente){
            WebSocketService.sendMessage(topicoSecaoAvulsaOrdemDia.value, msgSecaoAvulsaOrdemDia);
        }
      }
      
    const handleMensagemOrdemDiaSecaoAvulsa = (message: SecaoAvulsaMessage) => {
        if(message.sessionId !== sessionId.value){
            contador.value = 0;
            emEdicao.value = true;
            const proposicao = roteiro.ordemDia[message.indexSessao].subsessao
                                        [message.indexSubsessao].proposicoes
                                        [message.indexProposicao];

            const secaoAvulsa = {uuid: message.codigoSecao, 
                titulo: message.titulo,
                valor: message.valor
            };

            const secoesAvulsas = proposicao.roteiro[message.tipoSecaoAvulsa];

            const secaoExistente = secoesAvulsas.filter(secao => secao.uuid === secaoAvulsa.uuid);

            if(secaoExistente.length > 0){
                secaoExistente[0].titulo = secaoAvulsa.titulo;
                secaoExistente[0].valor = secaoAvulsa.valor;
            } else {
                secoesAvulsas.push(secaoAvulsa);
            }
            
            adicionarMensagemEdicaoOrdemDia(message.codigoSecao, message);
            
        }
    }

    const enviarExclusaoSecaoAvulsaOrdemDia = (message: SecaoAvulsaExclusaoMessage) => {
        if(roteiro?.codRoteiroPresidente){
            console.log("mensagem exclusao secao", message);
            WebSocketService.sendMessage(topicoExclusaoSecaoAvulsaOrdemDia.value, message);
        }
    }

    const handleExcluirSecaoOrdemDia = (message: SecaoAvulsaExclusaoMessage) => {
        if(message.sessionId !== sessionId.value){
            const proposicao = roteiro.ordemDia[message.indexSessao].subsessao
                                        [message.indexSubsessao].proposicoes
                                        [message.indexProposicao];

            if(proposicao){
                proposicao.roteiro[message.tipoSecaoAvulsa].splice(message.indexSecao, 1);
            }
        }
    }

    return {
        topicoSecaoAvulsaOrdemDia,
        topicoExclusaoSecaoAvulsaOrdemDia,
        enviarAtualizacaoSecaoAvulsaOrdemDia,
        enviarExclusaoSecaoAvulsaOrdemDia,
        handleMensagemOrdemDiaSecaoAvulsa,
        handleExcluirSecaoOrdemDia
    }
}