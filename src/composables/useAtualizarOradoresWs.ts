import {computed, Ref} from 'vue';
import {Orador} from '@/views/roteiro/domain/roteiro';
import WebSocketService from '@/services/websocketService';


export function useAtualizarOradoresWs(codRoteiro : number, sessionId: Ref<string>){

    const topicoAtualizarOradores = computed(
        () => `roteiroPresidente/${codRoteiro}/oradores/atualizar`
    );

    const enviarMensagemAtualizarOradores = () => {
        const message = {
            type: 'REQUEST_UPDATE',
            sessionId: sessionId.value
        };
        WebSocketService.sendMessage(topicoAtualizarOradores.value, message);
    };

    return {
        topicoAtualizarOradores,
        enviarMensagemAtualizarOradores
    };
}