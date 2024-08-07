import sockjs from "sockjs-client/dist/sockjs"
import { Client } from '@stomp/stompjs';
import { v4 as uuidv4 } from 'uuid';

class WebSocketService {

    private client;

    constructor() {
        this.client = new Client();
    }

    connect(codRoteiroPresidente: number, handleMsgRoteiroCampo, handleMsgOrdemdia) {
        const sessionId = uuidv4();
        this.client.configure({
            webSocketFactory: () => new sockjs(`${import.meta.env.VITE_API_ROTEIRO_BACKEND}/ws`, [], {
                sessionId: () => {
                    return sessionId;
                }
            }),
            onConnect: () => {
                console.log('Connected to WebSocket');
                this.client.subscribe(`/topic/roteiroPresidente/${codRoteiroPresidente}/atualizar`, message => {
                    handleMsgRoteiroCampo(JSON.parse(message.body));
                });
                this.client.subscribe(`/topic/roteiroPresidente/${codRoteiroPresidente}/ordemDia/atualizar`, message => {
                    handleMsgOrdemdia(JSON.parse(message.body));
                });
            },
            onDisconnect: () => {
                console.log('Disconnected from WebSocket');
            },
            onStompError: (frame) => {
                console.error('Broker reported error: ' + frame.headers['message']);
                console.error('Additional details: ' + frame.body);
            },
            debug: (str) => {
                if(import.meta.env.VITE_ENVIRONMENT !== 'prd')
                console.log(str);
            },
            reconnectDelay: 500,
        });
        this.client.activate();
        return sessionId;
    }

    disconnect() {
        if (this.client) {
            this.client.deactivate();
            console.log('Disconnected from WebSocket');
        }
    }

    sendMessage(topic, message) {
        const destination =  `/app/${topic}`;
        const payload = JSON.stringify(message);
        console.log(`enviando mensagem para ${destination}, conteúdo: ${payload}`);
        this.client.publish({ destination: destination,  body: payload });
    }
}

const webSocketService = new WebSocketService();
export default webSocketService;
