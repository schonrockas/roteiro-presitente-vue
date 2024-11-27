import {computed, ref} from 'vue';
import WebSocketService from '@/services/websocketService';
import {RoteiroSlide} from '@/views/roteiro/domain/slideFactory';
import Roteiro from '@/views/roteiro/domain/roteiro';


export type ApresentacaoMessage = {
    sessionId: string;
    campoEmApresentacao: string;
    uuidSecaoRoteiro: string;
    uuidSecaoAvulsa: string;
    campoProcedimental: string;
}

export type AvancarSlideMessage = {
    sessionId?: string;
    campo?: string;
    codSecaoAvulsa?: string;
    codProcedimental?:string;
    uuidSecaoRoteiro?: string;
}

type AvancarSlideParam = Omit<AvancarSlideMessage, 'sessionId'>;


const campoEmApresentacao = ref< string | undefined>();
const secaoRoteiroEmApresentacao = ref<string | undefined>();
const secaoAvulsaEmApresentacao = ref<string | undefined>();

export function useHandleApresentacao(roteiro?: Roteiro | null){
    const topicoApresentacao = computed(
        () => `roteiroPresidente/${roteiro?.codRoteiroPresidente}/apresentacao`
    );

    const topicoAvancarSlide = computed(
      () => `roteiroPresidente/${roteiro?.codRoteiroPresidente}/apresentacao/avancar`
    );

    const isApresentando = computed(
        () => campoEmApresentacao.value !== undefined && campoEmApresentacao.value.length > 0
    );

    const enviarApresentandoMessage = (conteudoSlide : RoteiroSlide) => {
        if(roteiro?.codRoteiroPresidente){
            WebSocketService.sendMessage(topicoApresentacao.value,
                    {
                        campoEmApresentacao: conteudoSlide.conteudo,
                        campoProcedimental: conteudoSlide.procedimentalSlide?.campoProcedimental,
                        uuidSecaoRoteiro: conteudoSlide.proposicaoSlide?.uuidSecaoRoteiro,
                        uuidSecaoAvulsa: conteudoSlide.uuidSecaoAvulsa
                    });
        }
    }

    const handleMensagemApresentacao = (message: ApresentacaoMessage) => {

        secaoRoteiroEmApresentacao.value = message.uuidSecaoRoteiro;

        secaoAvulsaEmApresentacao.value = message.uuidSecaoAvulsa;

        campoEmApresentacao.value = message.campoEmApresentacao;
    }

    const setProposicaoEmApresentacao = (uuidSecaoRoteiro: string) => {
        secaoRoteiroEmApresentacao.value = uuidSecaoRoteiro;
    }

    const enviarMensagemAvancarSlide = (param: AvancarSlideParam) => {
            WebSocketService.sendMessage(topicoAvancarSlide.value, param);
    }

    const $resetCamposApresentacao = () => {
        campoEmApresentacao.value = '';
        secaoRoteiroEmApresentacao.value = undefined;
        secaoAvulsaEmApresentacao.value = undefined;
    }



    return {
        topicoApresentacao,
        topicoAvancarSlide,
        isApresentando,
        campoEmApresentacao,
        secaoRoteiroEmApresentacao,
        secaoAvulsaEmApresentacao,
        enviarApresentandoMessage,
        handleMensagemApresentacao,
        setProposicaoEmApresentacao,
        enviarMensagemAvancarSlide,
        $resetCamposApresentacao
    }
}