import {Button} from '@/shared/components/Button'
import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom';

export const ChatForm = () => {
    const wsRef = useRef(null);
    const [message, setMessage] = useState('');
    const [receivedMessage, setReceivedMessage] = useState('');

    const params = useParams();

    const receiverId = params["*"];

    useEffect(()=>{
        const ws = new WebSocket('ws://localhost:3000/ws');

        wsRef.current = ws;

        const token = localStorage.getItem('accessToken');

        ws.onopen = () => {
            ws.send(JSON.stringify({
                "type": "auth","token": token
            }))
        }

        ws.onmessage = (event) => {
            console.log('Server:', event.data);
            setReceivedMessage(event.data);
        };

        ws.onerror = (error) => {
            console.error('WebSocket error:', error);
        };

        ws.onclose = () => {
            console.log('Disconnected');
        };

        return () => {
            ws.close();
        };

    }, []);
    
    const sendMessage = () => {
        const ws = wsRef.current;
        if (!message.trim()) return;

        ws.send(JSON.stringify({
            "type": "chat", receiverId, "content": message
        }))

        setMessage('');
    }

    return (
        <div className="bg-gray-400 min-h-screen">
            <main className="flex flex-col p-2 gap-5">
                <p>Chat room</p>
                <div className="bg-amber-50 h-150 p-5">
                    {receivedMessage}
                </div>
                <textarea value={message} placeholder='Content' rows={1} className="bg-amber-50" onChange={(e) => setMessage(e.target.value)}/>
                <Button onClick={sendMessage}>Send</Button>
            </main>
        </div>
    )
}