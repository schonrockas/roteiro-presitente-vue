import Roteiro from "@/models/roteiro";
import { computed, ref } from "vue";
import WebSocketService from '@/services/websocketService';

const campoEmApresentacao = ref< string | null>(null);

export type ApresentacaoMessage = {
    sessionId: string;
    campoEmApresentacao: string;
    indexSessao: number;
    indexSubsessao: number;
    indexProposicao: number;
}

export function useHandleApresentacao(roteiro: Roteiro){
    const topicoApresentacao = computed(
        () => `roteiroPresidente/${roteiro?.codRoteiroPresidente}/apresentacao`
    );

    const isApresentando = computed(
        () => campoEmApresentacao.value !== null && campoEmApresentacao.value.length > 0
    );

    const enviarApresentandoMessage = (campo: string) => {
        if(roteiro?.codRoteiroPresidente){
            WebSocketService.sendMessage(topicoApresentacao.value,
                    {campoEmApresentacao: campo});
        }
    }

    const handleMensagemApresentacao = (message: ApresentacaoMessage) => {
        console.log("mensagem apresentação", message);
        campoEmApresentacao.value = message.campoEmApresentacao
    }


    return {
        isApresentando,
        campoEmApresentacao,
        enviarApresentandoMessage,
        handleMensagemApresentacao
    }
}