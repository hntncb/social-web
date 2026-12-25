import { createContext, useContext, useEffect, useState } from "react";

const NotificationContext = createContext([]);

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        const es = new EventSource("/sse/events");
        es.addEventListener("message", (e) =>
            setNotifications((prev) => [...prev, JSON.parse(e.data)])
        );
        es.onerror = () => console.log("mất kết nối, trình duyệt sẽ tự nối lại");
        return () => es.close();
    }, []);

    return (
        <NotificationContext.Provider value={notifications}>
            {children}
        </NotificationContext.Provider>
    );
};

export const useNotifications = () => useContext(NotificationContext);