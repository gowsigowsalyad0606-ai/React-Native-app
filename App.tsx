/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import { StatusBar, StyleSheet, useColorScheme } from 'react-native';
import {
  SafeAreaProvider,
} from 'react-native-safe-area-context';
import React, { ReactNode } from 'react';
import { AuthProvider } from './src/AuthContext';
import { CartProvider } from './CartContext';
import { ThemeProvider } from './src/ThemeContext';
import AppNavigator from './AppNavigator';
import { StripeProvider } from '@stripe/stripe-react-native';
import NotificationListener from './src/components/NotificationListener';
import Config from './src/config';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <ThemeProvider>
        <StripeProvider {...({ publishableKey: Config.STRIPE_PUBLISHABLE_KEY } as any)}>
          <AuthProvider {...({} as any)}>
            <CartProvider {...({} as any)}>
              <NotificationListener />
              <AppNavigator />
            </CartProvider>
          </AuthProvider>
        </StripeProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  // No styles needed
});

export default App;
