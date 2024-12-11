import {computed, Ref} from 'vue';
import WebSocketService from '@/services/websocketService';


export function useAtualizarOradoresWs(codRoteiro : number){

    const topicoAtualizarOradores = computed(
        () => `roteiroPresidente/${codRoteiro}/oradores/atualizar`
    );

    const enviarMensagemAtualizarOradores = () => {
        const message = {
            type: 'REQUEST_UPDATE'
        };
        WebSocketService.sendMessage(topicoAtualizarOradores.value, message);
    };

    return {
        topicoAtualizarOradores,
        enviarMensagemAtualizarOradores
    };
}