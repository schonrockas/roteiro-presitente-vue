import { computed, ref } from "vue";
import WebSocketService from '@/services/websocketService';
import { RoteiroSlide } from "@/models/slideFactory";
import Roteiro from "@/models/roteiro";

export type ProposicaoEmApresentacao = {
    codProposicao: number;
    campoOrdemDia: string;
}

export type ProcedimentalEmApresentacao = {
    codProcedimental: string;
    campoProcedimental: string;
}

const campoEmApresentacao = ref< string | null>(null);
const proposicaoEmApresentacao = ref<ProposicaoEmApresentacao | undefined>(undefined);
const procedimentalEmApresentacao = ref<ProcedimentalEmApresentacao | undefined>(undefined);

export type ApresentacaoMessage = {
    sessionId: string;
    campoEmApresentacao: string;
    codProposicao: number;
    campoOrdemDia: string;
    codProcedimental: string;
    campoProcedimental: string;
}

export function useHandleApresentacao(roteiro?: Roteiro | null){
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
                        campoOrdemDia: conteudoSlide.proposicaoSlide?.campoOrdemDia,
                        codProcedimental: conteudoSlide.procedimentalSlide ? conteudoSlide.procedimentalSlide.codProcedimental
                                                                            : conteudoSlide.votacaoNominalSlide?.codProcedimental,
                        campoProcedimental: conteudoSlide.procedimentalSlide ? conteudoSlide.procedimentalSlide.campoProcedimental
                                                                             : conteudoSlide.votacaoNominalSlide?.campoProcedimental,
                        codProcedimentalVotacaoNominal: conteudoSlide.votacaoNominalSlide?.codProcedimentalVotacaoNominal

                    });
        }
    }

    const handleMensagemApresentacao = (message: ApresentacaoMessage) => {
        procedimentalEmApresentacao.value = {
            codProcedimental: message.codProcedimental,
            campoProcedimental: message.campoProcedimental,
        }
        proposicaoEmApresentacao.value = {codProposicao: message.codProposicao, 
            campoOrdemDia: message.campoOrdemDia}
        campoEmApresentacao.value = message.campoEmApresentacao
    }


    return {
        topicoApresentacao,
        isApresentando,
        campoEmApresentacao,
        proposicaoEmApresentacao,
        procedimentalEmApresentacao,
        enviarApresentandoMessage,
        handleMensagemApresentacao
    }
}