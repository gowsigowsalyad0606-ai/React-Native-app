import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useAuth } from './src/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'USER' | 'ADMIN';
  fallback?: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredRole, 
  fallback 
}) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!isAuthenticated) {
    return fallback || (
      <View style={styles.container}>
        <Text style={styles.messageText}>Please log in to access this page</Text>
      </View>
    );
  }

  // If no specific role is required, just check authentication
  if (!requiredRole) {
    return <>{children}</>;
  }

  // If specific role is required, check user role
  if (user?.role !== requiredRole) {
    return fallback || (
      <View style={styles.container}>
        <Text style={styles.messageText}>
          {requiredRole === 'ADMIN' 
            ? 'Admin access required' 
            : 'User access required'
          }
        </Text>
      </View>
    );
  }

  return <>{children}</>;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    fontSize: 16,
    color: '#666666',
  },
  messageText: {
    fontSize: 16,
    color: '#E74C3C',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});

export default ProtectedRoute;
