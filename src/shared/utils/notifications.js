// Simple notification system
let notificationListeners = [];

export const notifications = {
    list: [],

    subscribe: (callback) => {
        notificationListeners.push(callback);
        return () => {
            notificationListeners = notificationListeners.filter(cb => cb !== callback);
        };
    },

    notify: (message, type = "info", duration = 5000) => {
        const notification = {
            id: Date.now(),
            message,
            type, // info, success, warning, error
            duration,
            timestamp: new Date(),
        };

        notifications.list = [...notifications.list, notification];
        notificationListeners.forEach(cb => cb(notifications.list));

        if (duration > 0) {
            setTimeout(() => {
                notifications.remove(notification.id);
            }, duration);
        }

        return notification.id;
    },

    remove: (id) => {
        notifications.list = notifications.list.filter(n => n.id !== id);
        notificationListeners.forEach(cb => cb(notifications.list));
    },

    clear: () => {
        notifications.list = [];
        notificationListeners.forEach(cb => cb(notifications.list));
    },
};
