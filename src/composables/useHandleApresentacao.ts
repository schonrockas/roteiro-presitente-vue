import {computed, ref} from 'vue';
import WebSocketService from '@/services/websocketService';
import {RoteiroSlide} from '@/models/slideFactory';
import Roteiro from '@/models/roteiro';

export type ProposicaoEmApresentacao = {
    codProposicao: number;
    campoOrdemDia: string;
}

export type ProcedimentalEmApresentacao = {
    uuidRoteiroProcedimental: string;
    campoProcedimental: string;
}

export type ApresentacaoMessage = {
    sessionId: string;
    campoEmApresentacao: string;
    codProposicao: number;
    campoOrdemDia: string;
    uuidRoteiroProcedimental: string;
    campoProcedimental: string;
    codSecaoAvulsa?: string;
}

export type AvancarSlideMessage = {
    sessionId?: string;
    campo?: string;
    codProposicao?: number;
    codSecaoAvulsa?: string;
    codProcedimental?:string;
}

type AvancarSlideParam = Omit<AvancarSlideMessage, 'sessionId'>;


const campoEmApresentacao = ref< string | null>(null);
const secaoAvulsaEmApresentacao = ref<string | undefined>();
const proposicaoEmApresentacao = ref<ProposicaoEmApresentacao | undefined>(undefined);
const procedimentalEmApresentacao = ref<ProcedimentalEmApresentacao | undefined>(undefined);

export function useHandleApresentacao(roteiro?: Roteiro | null){
    const topicoApresentacao = computed(
        () => `roteiroPresidente/${roteiro?.codRoteiroPresidente}/apresentacao`
    );

    const topicoAvancarSlide = computed(
      () => `roteiroPresidente/${roteiro?.codRoteiroPresidente}/apresentacao/avancar`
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
                        uuidRoteiroProcedimental: conteudoSlide.procedimentalSlide?.uuidRoteiroProcedimental,
                        campoProcedimental: conteudoSlide.procedimentalSlide?.campoProcedimental,
                        codSecaoAvulsa: conteudoSlide.uuidSecaoAvulsa
                    });
        }
    }

    const handleMensagemApresentacao = (message: ApresentacaoMessage) => {

        procedimentalEmApresentacao.value = {
            uuidRoteiroProcedimental: message.uuidRoteiroProcedimental,
            campoProcedimental: message.campoProcedimental
        };
        
        proposicaoEmApresentacao.value = {
            codProposicao: message.codProposicao, 
            campoOrdemDia: message.campoOrdemDia
        };

        campoEmApresentacao.value = message.campoEmApresentacao;
        secaoAvulsaEmApresentacao.value = message.codSecaoAvulsa;
    }

    const setProposicaoEmApresentacao = (codProposicao: number, campoOrdemDia?: string) => {
        proposicaoEmApresentacao.value = {
            codProposicao: codProposicao, 
            campoOrdemDia: campoOrdemDia || ''
        };
    }

    const enviarMensagemAvancarSlide = (param: AvancarSlideParam) => {
            WebSocketService.sendMessage(topicoAvancarSlide.value, param);
    }

    const $resetCamposApresentacao = () => {
        campoEmApresentacao.value = '';
        proposicaoEmApresentacao.value = undefined;
        procedimentalEmApresentacao.value = undefined;
        secaoAvulsaEmApresentacao.value = undefined;
    }



    return {
        topicoApresentacao,
        topicoAvancarSlide,
        isApresentando,
        campoEmApresentacao,
        proposicaoEmApresentacao,
        procedimentalEmApresentacao,
        enviarApresentandoMessage,
        handleMensagemApresentacao,
        secaoAvulsaEmApresentacao,
        setProposicaoEmApresentacao,
        enviarMensagemAvancarSlide,
        $resetCamposApresentacao
    }
}