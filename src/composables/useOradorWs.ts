import { Ref } from "vue";
import Roteiro from "@/models/roteiro";

export type OradorMessage = {
    sessionId: string;
    idOrador: string;
    exibirApresentacao: boolean;
    falou: boolean
}

export function useOradorWs(roteiro: Roteiro, sessionId: Ref<string>){
    
    const handleMessagemOrador = (message: OradorMessage) => {
        if(message.sessionId !== sessionId.value){
            roteiro.atualizarExibicaoOrador(message.idOrador, 
                message.exibirApresentacao, message.falou);
        }
    }



    return {
        handleMessagemOrador
    }
}