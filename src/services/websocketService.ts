import sockjs from "sockjs-client/dist/sockjs"
import { Client } from '@stomp/stompjs';

class WebSocketService {

    private client;

    constructor() {
        this.client = new Client();
    }

    connect(codRoteiroPresidente: number, callback) {
        this.client.configure({
            webSocketFactory: () => new sockjs(`${import.meta.env.VITE_API_ROTEIRO_BACKEND}/ws`),
            onConnect: () => {
                console.log('Connected to WebSocket');
                this.client.subscribe(`/topic/roteiroPresidente/${codRoteiroPresidente}`, message => {
                    console.log('Received: ', message.body);
                    callback(message.body);
                });
            },
            onDisconnect: () => {
                console.log('Disconnected from WebSocket');
            },
            onStompError: (frame) => {
                console.error('Broker reported error: ' + frame.headers['message']);
                console.error('Additional details: ' + frame.body);
            }
        });
        this.client.activate();
    }

    disconnect() {
        if (this.client) {
            this.client.deactivate();
            console.log('Disconnected from WebSocket');
        }
    }

    sendMessage(codRoteiroPresidente, message) {
        const destination =  `/app/roteiroPresidente`;
        console.log(`enviando mensagem para ${destination}`);
        this.client.publish({ destination: destination,  body: JSON.stringify(message) });
    }
}

const webSocketService = new WebSocketService();
export default webSocketService;
