// API Configuration for FoodBuddy App
// This file contains all configuration settings for the app

import { Platform } from 'react-native';

// ⚠️ IMPORTANT: Update this to your machine's IP address for physical device testing
// Find your IP using: 
// Windows: ipconfig | findstr IPv4
// Mac/Linux: ifconfig | grep inet
const DEVELOPMENT_IP = '192.168.0.11'; // Your computer's actual IP - works over WiFi without adb reverse
const EMULATOR_IP = '10.0.2.2'; // Standard for Android Emulator

// Determine the API base URL based on environment
const getApiBaseUrl = (): string => {
    if (__DEV__) {
        // Development mode
        if (Platform.OS === 'android') {
            // Android Emulator bridge to host localhost is 10.0.2.2
            // If you run 'adb reverse tcp:8000 tcp:8000', you should use 'localhost'
            // We'll default to 10.0.2.2 as it works for most emulators out of the box

            // Use the actual development IP for WiFi connection (no adb reverse needed)
            return `http://${DEVELOPMENT_IP}:8000/api`;
        } else if (Platform.OS === 'ios') {
            // iOS Simulators use localhost
            // Use the actual development IP for WiFi connection
            return `http://${DEVELOPMENT_IP}:8000/api`;
        }
        return `http://${DEVELOPMENT_IP}:8000/api`;
    }

    // Production URL - update this when deploying
    return 'https://api.foodbuddy.com/api';
};

// App Configuration
const Config = {
    // API Configuration
    API_BASE_URL: getApiBaseUrl(),
    API_TIMEOUT: 15000, // 15 seconds
    DEVELOPMENT_IP, // Expose for debugging

    // Enable mock/offline mode when API is unreachable
    ENABLE_MOCK_MODE: false,

    // Currency Configuration
    CURRENCY: {
        SYMBOL: '₹',
        CODE: 'INR',
        NAME: 'Indian Rupee',
    },

    // App Information
    APP_NAME: 'FoodBuddy',
    APP_VERSION: '1.0.0',
    APP_BUILD: '1',

    // Feature Flags
    FEATURES: {
        SOCIAL_LOGIN: false, // Enable when implemented
        PUSH_NOTIFICATIONS: false, // Enable when implemented
        DARK_MODE: false, // Enable when implemented
        BIOMETRIC_AUTH: false, // Enable when implemented
        ORDER_TRACKING: true,
        OFFERS_ENABLED: true,
        REVIEWS_ENABLED: true,
    },

    // UI Configuration
    UI: {
        ANIMATION_DURATION: 300,
        TOAST_DURATION: 3000,
        SKELETON_LOADING: true,
    },

    // Pagination
    PAGINATION: {
        DEFAULT_PAGE_SIZE: 10,
        RESTAURANTS_PAGE_SIZE: 10,
        ORDERS_PAGE_SIZE: 20,
        MENU_ITEMS_PAGE_SIZE: 20,
    },

    // Cache Configuration
    CACHE: {
        RESTAURANTS_TTL: 5 * 60 * 1000, // 5 minutes
        MENU_TTL: 5 * 60 * 1000, // 5 minutes
        USER_TTL: 30 * 60 * 1000, // 30 minutes
    },

    // Storage Keys
    STORAGE_KEYS: {
        AUTH_TOKEN: 'authToken',
        USER_DATA: 'userData',
        CART_DATA: 'cartData',
        RECENT_SEARCHES: 'recentSearches',
        FAVORITE_RESTAURANTS: 'favoriteRestaurants',
    },

    // Validation Rules
    VALIDATION: {
        MIN_PASSWORD_LENGTH: 6,
        MAX_PASSWORD_LENGTH: 50,
        MIN_NAME_LENGTH: 2,
        MAX_NAME_LENGTH: 50,
        PHONE_REGEX: /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,4}[-\s.]?[0-9]{1,9}$/,
        EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },

    // Order Status Constants
    ORDER_STATUS: {
        PENDING: 'pending',
        CONFIRMED: 'confirmed',
        PREPARING: 'preparing',
        READY: 'ready',
        OUT_FOR_DELIVERY: 'out_for_delivery',
        DELIVERED: 'delivered',
        CANCELLED: 'cancelled',
    },

    // Payment Methods
    PAYMENT_METHODS: {
        CASH: 'cash',
        CARD: 'card',
        UPI: 'upi',
        WALLET: 'wallet',
    },

    // Mock Users for offline testing
    MOCK_USERS: [
        { email: 'admin@foodbuddy.com', password: 'admin123', name: 'Admin User', role: 'admin' as const },
        { email: 'user@foodbuddy.com', password: 'user123', name: 'Test User', role: 'user' as const },
        { email: 'partner@foodbuddy.com', password: 'partner123', name: 'Restaurant Partner', role: 'restaurant' as const },
        { email: 'rider@foodbuddy.com', password: 'rider123', name: 'Delivery Rider', role: 'delivery' as const },
        { email: 'john@example.com', password: 'password', name: 'John Doe', role: 'user' as const },
    ],

    // Stripe Configuration
    STRIPE_PUBLISHABLE_KEY: 'pk_test_51Sm7VgBttzg7wp6XJwgPLsdSzHA65odzin8RsANi59iaQjWLJO5TwQF2cowECISg5Y79bfhrj2Qqmcw80ugBupWL00Z0I0Rd8G', // <-- UPDATE THIS to your Stripe key
};

export default Config;

// For debugging - log the API URL in development
if (__DEV__) {
    console.log('🔧 API Base URL:', Config.API_BASE_URL);
    console.log('🔧 Mock Mode Enabled:', Config.ENABLE_MOCK_MODE);
}
