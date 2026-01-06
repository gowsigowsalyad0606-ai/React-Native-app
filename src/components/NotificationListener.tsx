import React, { useEffect, useState } from 'react';
import { Alert, Platform, PermissionsAndroid, Linking } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import api from '../services/api';
import { useAuth } from '../AuthContext';

// Register background handler (must be outside component)
messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('Background message received:', remoteMessage);
    // Background notifications are handled by the system automatically
});

const NotificationListener: React.FC = () => {
    const { isAuthenticated, user } = useAuth();
    const [lastNotificationId, setLastNotificationId] = useState<string | null>(null);

    // Check if app was opened from a notification (quit state)
    useEffect(() => {
        messaging()
            .getInitialNotification()
            .then(remoteMessage => {
                if (remoteMessage) {
                    console.log('App opened from quit state by notification:', remoteMessage);
                    // You can navigate to a specific screen based on notification data
                    // For now, just log it - the app will open to its default screen
                }
            });
    }, []);

    // Initialize FCM Push Notifications
    useEffect(() => {
        if (!isAuthenticated) return;

        const initializeFCM = async () => {
            try {
                // Request permission (Android 13+)
                if (Platform.OS === 'android' && Platform.Version >= 33) {
                    const granted = await PermissionsAndroid.request(
                        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
                    );
                    if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                        console.log('Notification permission denied');
                        return;
                    }
                }

                // Request permission (iOS & older Android)
                const authStatus = await messaging().requestPermission();
                const enabled =
                    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
                    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

                if (!enabled) {
                    console.log('Notification permission not granted');
                    return;
                }

                // Get FCM token and register with backend
                const token = await messaging().getToken();
                console.log('FCM Token:', token);
                await api.registerFcmToken(token);

                // Listen for token refresh
                const unsubscribeTokenRefresh = messaging().onTokenRefresh(async (newToken) => {
                    console.log('FCM Token refreshed');
                    await api.registerFcmToken(newToken);
                });

                // Handle foreground messages
                const unsubscribeMessage = messaging().onMessage(async (remoteMessage) => {
                    console.log('=== FOREGROUND MESSAGE RECEIVED ===');
                    console.log('Full message:', JSON.stringify(remoteMessage, null, 2));

                    // Get title and body from notification or data payload
                    const title = remoteMessage.notification?.title ||
                        (remoteMessage.data?.title as string) ||
                        'FoodBuddy';
                    const body = remoteMessage.notification?.body ||
                        (remoteMessage.data?.body as string) ||
                        (remoteMessage.data?.message as string) ||
                        'New notification';

                    // Show alert for foreground notification
                    Alert.alert(title, body, [
                        { text: 'OK', style: 'default' }
                    ]);
                });

                // Handle notification opened app
                const unsubscribeOpenedApp = messaging().onNotificationOpenedApp((remoteMessage) => {
                    console.log('Notification opened app:', remoteMessage);
                    // Handle navigation based on notification data if needed
                });

                return () => {
                    unsubscribeTokenRefresh();
                    unsubscribeMessage();
                    unsubscribeOpenedApp();
                };
            } catch (error) {
                console.error('FCM initialization error:', error);
            }
        };

        initializeFCM();
    }, [isAuthenticated]);

    // Polling fallback for in-app notifications
    useEffect(() => {
        let interval: any;

        if (isAuthenticated) {
            const checkNotifications = async () => {
                try {
                    const response = await api.getNotifications();
                    if (response.success && response.data && response.data.length > 0) {
                        const latestNotification = response.data[0];

                        if (!latestNotification.isRead && latestNotification._id !== lastNotificationId) {
                            setLastNotificationId(latestNotification._id);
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

            checkNotifications();
            interval = setInterval(checkNotifications, 30000);
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isAuthenticated, lastNotificationId]);

    return null;
};

export default NotificationListener;
