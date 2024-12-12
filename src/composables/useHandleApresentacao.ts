import {computed, ref} from 'vue';
import WebSocketService from '@/services/websocketService';
import {RoteiroSlide} from '@/views/roteiro/domain/slideFactory';
import Roteiro from '@/views/roteiro/domain/roteiro';


export type ApresentacaoMessage = {
    sessionId: string;
    uuidSecaoRoteiro: string;
}

export type AvancarSlideMessage = {
    sessionId?: string;
    uuidSecaoRoteiro?: string;
}

type AvancarSlideParam = Omit<AvancarSlideMessage, 'sessionId'>;

const secaoRoteiroEmApresentacao = ref<string | undefined>();

export function useHandleApresentacao(roteiro?: Roteiro | null, codRoteiroPresidente?: number){
    const topicoApresentacao = computed(
        () => `roteiroPresidente/${codRoteiroPresidente ?? roteiro?.codRoteiroPresidente}/apresentacao`
    );

    const topicoAvancarSlide = computed(
      () => `roteiroPresidente/${codRoteiroPresidente ?? roteiro?.codRoteiroPresidente}/apresentacao/avancar`
    );

    const isApresentando = computed(
        () => secaoRoteiroEmApresentacao.value !== undefined && secaoRoteiroEmApresentacao.value.length > 0
    );

    const enviarApresentandoMessage = (conteudoSlide : RoteiroSlide) => {
        if(roteiro?.codRoteiroPresidente){
            WebSocketService.sendMessage(topicoApresentacao.value,
                    {
                        uuidSecaoRoteiro: conteudoSlide.uuidSecaoRoteiro
                    }
            );
        }
    }

    const handleMensagemApresentacao = (message: ApresentacaoMessage) => {

        secaoRoteiroEmApresentacao.value = message.uuidSecaoRoteiro;
    }

    const setProposicaoEmApresentacao = (uuidSecaoRoteiro: string) => {
        secaoRoteiroEmApresentacao.value = uuidSecaoRoteiro;
    }

    const enviarMensagemAvancarSlide = (param: AvancarSlideParam) => { 
        if(param.uuidSecaoRoteiro){
            WebSocketService.sendMessage(topicoAvancarSlide.value, param);
        }
    }

    const $resetCamposApresentacao = () => {
        secaoRoteiroEmApresentacao.value = undefined;
    }
    
    return {
        topicoApresentacao,
        topicoAvancarSlide,
        isApresentando,
        secaoRoteiroEmApresentacao,
        enviarApresentandoMessage,
        handleMensagemApresentacao,
        setProposicaoEmApresentacao,
        enviarMensagemAvancarSlide,
        $resetCamposApresentacao
    }
}