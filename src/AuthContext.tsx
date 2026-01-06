import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from './services/api';
import Config from './config';

interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'user' | 'admin' | 'restaurant' | 'delivery';
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string; data?: any }>;
  logout: () => void;
  register: (userData: { name: string; email: string; password: string; phone?: string; role?: 'user' | 'delivery' }) => Promise<{ success: boolean; message?: string }>;
  forgotPassword: (email: string) => Promise<{ success: boolean; message?: string }>;
  resetPassword: (token: string, newPassword: string) => Promise<{ success: boolean; message?: string }>;
  verifyResetToken: (token: string) => Promise<{ success: boolean; message?: string }>;
  loading: boolean;
  splashShown: boolean;
  setSplashShown: (shown: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock login function for when API is unavailable
const mockLogin = (email: string, password: string): { success: boolean; message?: string; data?: any } => {
  console.log('🔧 Attempting mock login...');

  const mockUser = Config.MOCK_USERS.find(
    u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );

  if (mockUser) {
    // Generate a mock token
    const mockToken = `mock_token_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    return {
      success: true,
      data: {
        token: mockToken,
        user: {
          _id: `mock_${mockUser.email}`,
          name: mockUser.name,
          email: mockUser.email,
          role: mockUser.role,
        },
      },
    };
  }

  return {
    success: false,
    message: 'Invalid email or password. Try: admin@foodbuddy.com / admin123 or user@foodbuddy.com / user123',
  };
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [splashShown, setSplashShown] = useState(false);

  // Check for existing token on app start
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const storedToken = await AsyncStorage.getItem(Config.STORAGE_KEYS.AUTH_TOKEN);
        const userData = await AsyncStorage.getItem(Config.STORAGE_KEYS.USER_DATA);

        if (storedToken && userData) {
          setToken(storedToken);
          setUser(JSON.parse(userData));
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error('Error checking auth:', error);
      }
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      console.log('🔐 Attempting login with:', { email, password: '***' });

      let response;
      let usedMockMode = false;

      try {
        // Try the actual API first
        response = await api.login(email, password);
        console.log('✅ API login response:', response);
      } catch (apiError: any) {
        console.log('❌ API login failed:', apiError.message);

        // If API fails and mock mode is enabled, try mock login
        if (Config.ENABLE_MOCK_MODE) {
          console.log('🔧 Falling back to mock login...');
          response = mockLogin(email, password);
          usedMockMode = true;
        } else {
          throw apiError;
        }
      }

      if (response.success) {
        const { token: authToken, user: userData } = response.data;

        // Store token and user data
        await AsyncStorage.setItem(Config.STORAGE_KEYS.AUTH_TOKEN, authToken);
        await AsyncStorage.setItem(Config.STORAGE_KEYS.USER_DATA, JSON.stringify(userData));

        setUser(userData);
        setToken(authToken);
        setIsAuthenticated(true);

        const message = usedMockMode ? 'Logged in (offline mode)' : 'Login successful';
        console.log(`✅ ${message}`);

        return { success: true, data: response.data };
      } else {
        console.log('❌ Login failed:', response.message);
        return { success: false, message: response.message };
      }
    } catch (error: any) {
      console.log('❌ Login error:', error);
      console.log('Error response:', error.response?.data);

      // Final fallback to mock login if enabled
      if (Config.ENABLE_MOCK_MODE) {
        console.log('🔧 Final fallback to mock login...');
        const mockResponse = mockLogin(email, password);

        if (mockResponse.success) {
          const { token: authToken, user: userData } = mockResponse.data;

          await AsyncStorage.setItem(Config.STORAGE_KEYS.AUTH_TOKEN, authToken);
          await AsyncStorage.setItem(Config.STORAGE_KEYS.USER_DATA, JSON.stringify(userData));

          setUser(userData);
          setToken(authToken);
          setIsAuthenticated(true);

          return { success: true, data: mockResponse.data };
        } else {
          return mockResponse;
        }
      }

      const message = error.response?.data?.message || error.response?.data?.error || 'Login failed. Check if backend is running.';
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData: { name: string; email: string; password: string; phone?: string; role?: 'user' | 'delivery' }) => {
    try {
      setLoading(true);
      const response = await api.register(userData);

      if (response.success) {
        return { success: true };
      } else {
        return { success: false, message: response.message };
      }
    } catch (error: any) {
      // If API fails and mock mode is enabled, simulate successful registration
      if (Config.ENABLE_MOCK_MODE) {
        console.log('🔧 Mock registration - user can now login with provided credentials');
        return { success: true, message: 'Registration successful (offline mode). You can now login.' };
      }

      const message = error.response?.data?.message || 'Registration failed';
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem(Config.STORAGE_KEYS.AUTH_TOKEN);
      await AsyncStorage.removeItem(Config.STORAGE_KEYS.USER_DATA);
      await AsyncStorage.removeItem(Config.STORAGE_KEYS.CART_DATA);
      setToken(null);
      setUser(null);
      setIsAuthenticated(false);
      console.log('👋 Logged out successfully');
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  const forgotPassword = async (email: string) => {
    try {
      setLoading(true);
      const response = await api.forgotPassword(email);

      if (response.success) {
        return { success: true, message: response.message || 'Password reset email sent' };
      } else {
        return { success: false, message: response.message || 'Failed to send reset email' };
      }
    } catch (error: any) {
      // Mock mode fallback
      if (Config.ENABLE_MOCK_MODE) {
        return { success: true, message: 'Password reset email sent (offline mode - check console)' };
      }
      const message = error.response?.data?.message || 'Failed to send reset email';
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (resetToken: string, newPassword: string) => {
    try {
      setLoading(true);
      const response = await api.resetPassword(resetToken, newPassword);

      if (response.success) {
        return { success: true, message: response.message || 'Password reset successful' };
      } else {
        return { success: false, message: response.message || 'Failed to reset password' };
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to reset password';
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const verifyResetToken = async (resetToken: string) => {
    try {
      setLoading(true);
      const response = await api.verifyResetToken(resetToken);

      if (response.success) {
        return { success: true, message: response.message || 'Token is valid' };
      } else {
        return { success: false, message: response.message || 'Invalid or expired token' };
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Invalid or expired token';
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{
      isAuthenticated,
      user,
      token,
      login,
      logout,
      register,
      forgotPassword,
      resetPassword,
      verifyResetToken,
      loading,
      splashShown,
      setSplashShown
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};