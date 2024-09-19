import sockjs from "sockjs-client/dist/sockjs"
import { Client } from '@stomp/stompjs';
import { v4 as uuidv4 } from 'uuid';

class WebSocketService {

    private client;

    constructor() {
        this.client = new Client();
    }

    connect(codRoteiroPresidente: number, handleMsgRoteiroCampo, handleMsgOrdemdia, 
            handleMensagemSecaoAvulsa, handleMensagemOrdemDiaSecaoAvulsa, 
            handleMensagemProcedimental, handleMensagemApresentacao, handleMensagemOrador) : Promise<string> {
        return new Promise((resolve, reject) => {
            const sessionId = uuidv4();

            this.client.configure({
                webSocketFactory: () => new sockjs(`${import.meta.env.VITE_API_ROTEIRO_BACKEND}/ws`, [], {
                    sessionId: () => {
                        return sessionId;
                    }
                }),
                onConnect: () => {
                    this.client.subscribe(`/topic/roteiroPresidente/${codRoteiroPresidente}/atualizar`, message => {
                        handleMsgRoteiroCampo(JSON.parse(message.body));
                    });
                    this.client.subscribe(`/topic/roteiroPresidente/${codRoteiroPresidente}/ordemDia/atualizar`, message => {
                        handleMsgOrdemdia(JSON.parse(message.body));
                    });
                    this.client.subscribe(`/topic/roteiroPresidente/${codRoteiroPresidente}/secaoAvulsa/atualizar`, message => {
                        handleMensagemSecaoAvulsa(JSON.parse(message.body));
                    });
                    this.client.subscribe(`/topic/roteiroPresidente/${codRoteiroPresidente}/ordemDia/secaoAvulsa/atualizar`, message => {
                        handleMensagemOrdemDiaSecaoAvulsa(JSON.parse(message.body));
                    });
                    this.client.subscribe(`/topic/roteiroPresidente/${codRoteiroPresidente}/procedimentais/atualizar`, message => {
                        handleMensagemProcedimental(JSON.parse(message.body));
                    });
                    this.client.subscribe(`/topic/roteiroPresidente/${codRoteiroPresidente}/apresentacao`, message => {
                        handleMensagemApresentacao(JSON.parse(message.body));
                    });
                    this.client.subscribe(`/topic/roteiroPresidente/${codRoteiroPresidente}/orador/exibir`, message => {
                        handleMensagemOrador(JSON.parse(message.body));
                    });
                    resolve(sessionId);
                },
                onStompError: (frame) => {
                    console.error('Broker reported error: ' + frame.headers['message']);
                    console.error('Additional details: ' + frame.body);
                    reject(frame);
                },
                debug: (str) => {
                    if(import.meta.env.VITE_ENVIRONMENT !== 'prd')
                    console.log(str);
                },
                reconnectDelay: 500,
            });

            this.client.activate();
           
        });
        
    }

    disconnect() {
        if (this.client) {
            this.client.deactivate();
        }
    }

    isConnected(){
        return this.client.connected;
    }

    sendMessage(topic, message) {
        const destination =  `/app/${topic}`;
        const payload = JSON.stringify(message);
        this.client.publish({ destination: destination,  body: payload });
    }

    subscribe(topico: string,handleCallback){
        this.client.subscribe(`/topic/${topico}`, message => {
            handleCallback(JSON.parse(message.body));
        });
    }
}

const webSocketService = new WebSocketService();
export default webSocketService;
