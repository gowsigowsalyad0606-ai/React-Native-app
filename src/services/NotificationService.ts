import messaging from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert, Platform, PermissionsAndroid } from 'react-native';
import api from './api';

class NotificationService {
    private isInitialized = false;

    /**
     * Initialize the notification service
     * Call this on app startup
     */
    async initialize(): Promise<void> {
        if (this.isInitialized) return;

        try {
            // Request permission
            const hasPermission = await this.requestPermission();
            if (!hasPermission) {
                console.log('Notification permission denied');
                return;
            }

            // Get FCM token
            const token = await this.getToken();
            if (token) {
                console.log('FCM Token:', token);
                await this.registerTokenWithBackend(token);
            }

            // Listen for token refresh
            messaging().onTokenRefresh(async (newToken) => {
                console.log('FCM Token refreshed:', newToken);
                await this.registerTokenWithBackend(newToken);
            });

            // Handle foreground messages
            messaging().onMessage(async (remoteMessage) => {
                console.log('Foreground notification:', remoteMessage);
                this.showLocalNotification(remoteMessage);
            });

            // Handle background message clicks
            messaging().onNotificationOpenedApp((remoteMessage) => {
                console.log('Notification opened app:', remoteMessage);
                this.handleNotificationPress(remoteMessage);
            });

            // Check if app was opened from a notification
            const initialNotification = await messaging().getInitialNotification();
            if (initialNotification) {
                console.log('App opened from notification:', initialNotification);
                this.handleNotificationPress(initialNotification);
            }

            this.isInitialized = true;
        } catch (error) {
            console.error('Failed to initialize notifications:', error);
        }
    }

    /**
     * Request notification permissions
     */
    async requestPermission(): Promise<boolean> {
        try {
            if (Platform.OS === 'android' && Platform.Version >= 33) {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
                );
                return granted === PermissionsAndroid.RESULTS.GRANTED;
            }

            const authStatus = await messaging().requestPermission();
            const enabled =
                authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
                authStatus === messaging.AuthorizationStatus.PROVISIONAL;

            return enabled;
        } catch (error) {
            console.error('Permission request failed:', error);
            return false;
        }
    }

    /**
     * Get the FCM token
     */
    async getToken(): Promise<string | null> {
        try {
            const token = await messaging().getToken();
            console.log('Retrieved FCM token:', token);
            await AsyncStorage.setItem('fcmToken', token);
            return token;
        } catch (error) {
            console.error('Failed to get FCM token:', error);
            return null;
        }
    }

    /**
     * Register FCM token with backend
     */
    async registerTokenWithBackend(token: string): Promise<void> {
        try {
            await api.registerFcmToken(token);
            console.log('FCM token registered with backend');
        } catch (error) {
            console.error('Failed to register FCM token:', error);
        }
    }

    /**
     * Show local notification for foreground messages
     */
    showLocalNotification(remoteMessage: any): void {
        const { notification, data } = remoteMessage;
        if (notification) {
            Alert.alert(
                notification.title || 'FoodBuddy',
                notification.body || '',
                [
                    { text: 'OK', onPress: () => this.handleNotificationPress(remoteMessage) }
                ]
            );
        }
    }

    /**
     * Handle notification press
     */
    handleNotificationPress(remoteMessage: any): void {
        const { data } = remoteMessage;
        // Handle navigation based on notification type
        if (data?.type === 'order_update' && data?.orderId) {
            // Navigate to order tracking - implement navigation logic here
            console.log('Navigate to order:', data.orderId);
        }
    }

    /**
     * Unsubscribe from notifications (logout)
     */
    async unsubscribe(): Promise<void> {
        try {
            await messaging().deleteToken();
            await AsyncStorage.removeItem('fcmToken');
            console.log('Unsubscribed from notifications');
        } catch (error) {
            console.error('Failed to unsubscribe:', error);
        }
    }
}

export default new NotificationService();
