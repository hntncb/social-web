import { useNotifications } from "../NotificationProvider";

export const NotificationForm = () => {
    const notifications = useNotifications();

    return (
        <div>
            <p>Notifications</p>
            {notifications.map((item, index) => (
                <div key={item.id ?? index}>{item.message ?? JSON.stringify(item)}</div>
            ))}
        </div>
    );
};