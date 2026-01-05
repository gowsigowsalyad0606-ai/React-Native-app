import React, { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import api from '../services/api';
import { useAuth } from '../AuthContext';

const NotificationListener: React.FC = () => {
    const { isAuthenticated } = useAuth();
    const [lastNotificationId, setLastNotificationId] = useState<string | null>(null);

    useEffect(() => {
        let interval: any;

        if (isAuthenticated) {
            // Check for notifications every 30 seconds
            const checkNotifications = async () => {
                try {
                    const response = await api.getNotifications();
                    if (response.success && response.data && response.data.length > 0) {
                        const latestNotification = response.data[0];

                        // Only show alert if it's a new unread notification
                        if (!latestNotification.isRead && latestNotification._id !== lastNotificationId) {
                            setLastNotificationId(latestNotification._id);

                            // Mark as read immediately to prevent showing again on app restart
                            api.markNotificationRead(latestNotification._id).catch(console.log);

                            Alert.alert(
                                latestNotification.title || 'New Notification',
                                latestNotification.message,
                                [{ text: 'OK' }]
                            );
                        }
                    }
                } catch (error) {
                    console.log('Error fetching notifications:', error);
                }
            };

            checkNotifications(); // Initial check
            interval = setInterval(checkNotifications, 30000);
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isAuthenticated, lastNotificationId]);

    return null; // This component doesn't render anything visible
};

export default NotificationListener;
