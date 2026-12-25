import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import api from "@/shared/services/api";

export const useChat = () => {
    const wsRef = useRef(null);
    
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState([]);

    const params = useParams();
    const receiverId = params["*"];
    const receiverIdRef = useRef(receiverId);

    useEffect(() => {
        setMessages([]);
        setMessage('');
        receiverIdRef.current = receiverId;
        if (!receiverId) return;
        
        let ignore = false;

        const loadMessages = async () => {
            try {
                const response = await api.get(`/v1/chat/${receiverId}`);
                if (!ignore) setMessages(response.data.data);
            } catch (error) {
                console.error('Lỗi tải tin nhắn:', error);
            }
        };

        loadMessages();

        return () => {
            ignore = true;
        };
    }, [receiverId]);

    useEffect(() => {
        const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
        const ws = new WebSocket(`${protocol}://${window.location.host}/ws`);

        wsRef.current = ws;

        const token = localStorage.getItem('accessToken');

        ws.onopen = () => {
            ws.send(JSON.stringify({ type: 'auth', token }));
        };

        ws.onmessage = (event) => {
            let msg;
            try {
                msg = JSON.parse(event.data);
            } catch {
                return;
            }

            if (msg.type === 'ack') {
                setMessages((prev) =>
                    prev.map((m) =>
                        m.clientMessageId === msg.data.clientMessageId
                            ? { ...m, ...msg.data }
                            : m
                    )
                );
            }

            if (msg.type === 'message') {
                if (String(msg.data.senderId) !== String(receiverIdRef.current)) return;
                setMessages((prev) =>
                    prev.some((m) => m.id === msg.data.id)
                        ? prev
                        : [...prev, msg.data]
                );
            }

            if (msg.type === 'error' && msg.clientMessageId) {
                setMessages((prev) =>
                    prev.map((m) =>
                        m.clientMessageId === msg.clientMessageId
                            ? { ...m, status: 'failed' }
                            : m
                    )
                );
            }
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
        const content = message.trim();
        if (!content) return;

        if (!ws || ws.readyState !== WebSocket.OPEN) {
            console.log('WebSocket chưa kết nối!');
            return;
        }

        const clientMessageId = uuidv4();

        setMessages((prev) => [
            ...prev,
            { clientMessageId, content, status: 'sending' },
        ]);

        ws.send(JSON.stringify({
            type: 'chat',
            receiverId,
            content,
            clientMessageId,
        }));

        setMessage('');
    };

    return { message, setMessage, messages, sendMessage };
};