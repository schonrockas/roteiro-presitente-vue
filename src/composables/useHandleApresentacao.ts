import Roteiro, { RoteiroSlide } from "@/models/roteiro";
import { computed, ref } from "vue";
import WebSocketService from '@/services/websocketService';

export type ProposicaoEmApresentacao = {
    codProposicao: number;
    campoOrdemDia: string;
}

const campoEmApresentacao = ref< string | null>(null);
const proposicaoEmApresentacao = ref<ProposicaoEmApresentacao | undefined>(undefined);

export type ApresentacaoMessage = {
    sessionId: string;
    campoEmApresentacao: string;
    codProposicao: number;
    campoOrdemDia: string;
}

export function useHandleApresentacao(roteiro: Roteiro){
    const topicoApresentacao = computed(
        () => `roteiroPresidente/${roteiro?.codRoteiroPresidente}/apresentacao`
    );

    const isApresentando = computed(
        () => campoEmApresentacao.value !== null && campoEmApresentacao.value.length > 0
    );

    const enviarApresentandoMessage = (conteudoSlide : RoteiroSlide) => {
        if(roteiro?.codRoteiroPresidente){
            WebSocketService.sendMessage(topicoApresentacao.value,
                    {campoEmApresentacao: conteudoSlide.conteudo, 
                        codProposicao: conteudoSlide.proposicaoSlide?.codProposicao,
                        campoOrdemDia: conteudoSlide.proposicaoSlide?.campoOrdemDia});
        }
    }

    const handleMensagemApresentacao = (message: ApresentacaoMessage) => {
        proposicaoEmApresentacao.value = {codProposicao: message.codProposicao, 
            campoOrdemDia: message.campoOrdemDia}
        campoEmApresentacao.value = message.campoEmApresentacao
    }


    return {
        isApresentando,
        campoEmApresentacao,
        proposicaoEmApresentacao,
        enviarApresentandoMessage,
        handleMensagemApresentacao
    }
}