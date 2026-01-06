import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TouchableOpacity, Text, View, Alert, StyleSheet, Image } from 'react-native';
import { useAuth } from './src/AuthContext';
import { useCart } from './CartContext';
import { ThemeProvider, useTheme } from './src/ThemeContext';
import SplashScreen from './SplashScreen';
import SigninScreen from './SigninScreen';
import SignupScreen from './SignupScreen';
import ForgotPasswordScreen from './ForgotPasswordScreen';
import RestaurantList from './RestaurantList';
import Menu from './Menu';
import Cart from './Cart';
import OrderSummary from './OrderSummary';
import OrderTracking from './OrderTracking';
import UserOrderHistory from './UserOrderHistory';
import ActiveOrders from './ActiveOrders';
import ProfileScreen from './ProfileScreen';
import AdminDashboard from './AdminDashboard';
import AdminCategories from './AdminCategories';
import AdminFoodItems from './AdminFoodItems';
import AdminOffers from './AdminOffers';
import AdminOrders from './AdminOrders';
import AdminRestaurants from './AdminRestaurants';
import AdminUsers from './AdminUsers';
import AdminAnalytics from './AdminAnalytics';
import AdminPayouts from './AdminPayouts';
import AdminBroadcast from './AdminBroadcast';
import AdminApplications from './AdminApplications';
import RestaurantDashboard from './RestaurantDashboard';
import RestaurantMenu from './RestaurantMenu';
import RestaurantOrders from './RestaurantOrders';
import RestaurantStats from './RestaurantStats';
import RestaurantSettings from './RestaurantSettings';
import PartnerRegistrationScreen from './PartnerRegistrationScreen';
import DeliveryDashboard from './DeliveryDashboard';
import DeliveryOrders from './DeliveryOrders';
import DeliveryHistory from './DeliveryHistory';
import ProtectedRoute from './ProtectedRoute';

// Type definitions for all screens
export type AuthStackParamList = {
  Signin: undefined;
  Signup: undefined;
  ForgotPassword: undefined;
};

export type MainStackParamList = {
  RestaurantList: undefined;
  Menu: { restaurantId: string; restaurantName: string };
  Cart: undefined;
  OrderSummary: { restaurantName: string; items: any[]; total: number };
  OrderTracking: { orderId: string };
  UserOrderHistory: undefined;
  ActiveOrders: undefined;
  Profile: undefined;
  PartnerRegistration: undefined;
};

export type AdminStackParamList = {
  AdminDashboard: undefined;
  AdminCategories: undefined;
  AdminFoodItems: undefined;
  AdminOffers: undefined;
  AdminOrders: { userId?: string } | undefined;
  AdminRestaurants: undefined;
  AdminProfile: undefined;
  AdminUsers: undefined;
  AdminAnalytics: undefined;
  AdminPayouts: undefined;
  AdminBroadcast: undefined;
  AdminApplications: undefined;
};

export type RestaurantStackParamList = {
  RestaurantDashboard: undefined;
  RestaurantOrders: undefined;
  RestaurantMenu: undefined;
  RestaurantStats: undefined;
  RestaurantSettings: undefined;
};

export type DeliveryStackParamList = {
  DeliveryDashboard: undefined;
  DeliveryOrders: { tab?: 'available' | 'tasks' };
  DeliveryHistory: undefined;
  Profile: undefined;
};

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const MainStack = createNativeStackNavigator<MainStackParamList>();
const AdminStack = createNativeStackNavigator<AdminStackParamList>();
const RestaurantStack = createNativeStackNavigator<RestaurantStackParamList>();
const DeliveryStack = createNativeStackNavigator<DeliveryStackParamList>();

// Cart Header Button Component
const CartHeaderButton = ({ navigation, cartItemCount }: { navigation: any; cartItemCount: number }) => (
  <TouchableOpacity
    style={[
      styles.cartButton,
      cartItemCount > 0 && styles.cartButtonActive,
    ]}
    onPress={() => navigation.navigate('Cart')}
    disabled={cartItemCount === 0}
  >
    <Text style={styles.cartIcon}>🛒</Text>
    {cartItemCount > 0 && (
      <View style={styles.cartBadge}>
        <Text style={styles.cartBadgeText}>{cartItemCount}</Text>
      </View>
    )}
  </TouchableOpacity>
);

// Profile Header Button Component
const ProfileHeaderButton = ({ navigation }: { navigation: any }) => (
  <TouchableOpacity
    style={styles.profileButton}
    onPress={() => navigation.navigate('Profile')}
  >
    <Text style={styles.profileIcon}>👤</Text>
  </TouchableOpacity>
);

// Auth Navigator (Login/Register screens)
function AuthNavigator() {
  const { splashShown, setSplashShown } = useAuth();

  if (!splashShown) {
    return <SplashScreen onFinish={() => setSplashShown(true)} />;
  }

  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <AuthStack.Screen name="Signin" component={SigninScreen} />
      <AuthStack.Screen name="Signup" component={SignupScreen} />
      <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </AuthStack.Navigator>
  );
}

// Main Navigator (User screens)
function MainNavigator() {
  const { cartItemCount } = useCart();
  const { logout, user } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  return (
    <MainStack.Navigator
      screenOptions={({ navigation }) => ({
        headerShown: true,
        headerStyle: {
          backgroundColor: '#FF7A00',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
        headerShadowVisible: true,
        animation: 'slide_from_right',
        headerRight: () => (
          <View style={styles.headerRight}>
            <ProfileHeaderButton navigation={navigation} />
            <CartHeaderButton navigation={navigation} cartItemCount={cartItemCount} />
          </View>
        ),
      })}
    >
      <MainStack.Screen
        name="RestaurantList"
        component={RestaurantList}
        options={{
          title: 'FoodBuddy',
          headerLeft: () => (
            <View style={styles.headerUserInfo}>
              <Text style={styles.headerGreeting}>Hi, {user?.name?.split(' ')[0] || 'Guest'}! 👋</Text>
            </View>
          ),
        }}
      />
      <MainStack.Screen
        name="Menu"
        component={Menu}
        options={({ route }) => ({
          title: route.params.restaurantName,
        })}
      />
      <MainStack.Screen
        name="Cart"
        component={Cart}
        options={{
          title: 'Your Cart',
        }}
      />
      <MainStack.Screen
        name="OrderSummary"
        component={OrderSummary}
        options={{
          title: 'Order Summary',
        }}
      />
      <MainStack.Screen
        name="OrderTracking"
        component={OrderTracking}
        options={{
          title: 'Track Order',
        }}
      />
      <MainStack.Screen
        name="UserOrderHistory"
        component={UserOrderHistory}
        options={{
          headerShown: false,
        }}
      />
      <MainStack.Screen
        name="ActiveOrders"
        component={ActiveOrders}
        options={{
          headerShown: false,
        }}
      />
      <MainStack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'My Profile',
          headerShown: false,
        }}
      />
      <MainStack.Screen
        name="PartnerRegistration"
        component={PartnerRegistrationScreen}
        options={{
          title: 'Become a Partner',
          headerShown: false,
        }}
      />
    </MainStack.Navigator>
  );
}

// Admin Navigator
function AdminNavigator() {
  return (
    <AdminStack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <AdminStack.Screen
        name="AdminDashboard"
        component={AdminDashboard}
      />
      <AdminStack.Screen
        name="AdminCategories"
        component={AdminCategories}
      />
      <AdminStack.Screen
        name="AdminFoodItems"
        component={AdminFoodItems}
      />
      <AdminStack.Screen
        name="AdminOffers"
        component={AdminOffers}
      />
      <AdminStack.Screen
        name="AdminOrders"
        component={AdminOrders}
      />
      <AdminStack.Screen
        name="AdminRestaurants"
        component={AdminRestaurants}
      />
      <AdminStack.Screen
        name="AdminProfile"
        component={ProfileScreen}
      />
      <AdminStack.Screen
        name="AdminUsers"
        component={AdminUsers}
      />
      <AdminStack.Screen
        name="AdminAnalytics"
        component={AdminAnalytics}
      />
      <AdminStack.Screen
        name="AdminPayouts"
        component={AdminPayouts}
      />
      <AdminStack.Screen
        name="AdminBroadcast"
        component={AdminBroadcast}
      />
      <AdminStack.Screen
        name="AdminApplications"
        component={AdminApplications}
      />
    </AdminStack.Navigator>
  );
}

// Restaurant Navigator (Restaurant Partner screens)
function RestaurantNavigator() {
  return (
    <RestaurantStack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <RestaurantStack.Screen
        name="RestaurantDashboard"
        component={RestaurantDashboard}
      />
      {/* Fallback to Dashboard for implemented screens for now */}
      <RestaurantStack.Screen
        name="RestaurantOrders"
        component={RestaurantOrders}
      />
      <RestaurantStack.Screen
        name="RestaurantMenu"
        component={RestaurantMenu}
      />
      <RestaurantStack.Screen
        name="RestaurantStats"
        component={RestaurantStats}
      />
      <RestaurantStack.Screen
        name="RestaurantSettings"
        component={RestaurantSettings}
      />
    </RestaurantStack.Navigator>
  );
}

// Delivery Navigator
function DeliveryNavigator() {
  return (
    <DeliveryStack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <DeliveryStack.Screen
        name="DeliveryDashboard"
        component={DeliveryDashboard}
      />
      <DeliveryStack.Screen
        name="DeliveryOrders"
        component={DeliveryOrders}
      />
      <DeliveryStack.Screen
        name="DeliveryHistory"
        component={DeliveryHistory}
      />
      <DeliveryStack.Screen
        name="Profile"
        component={ProfileScreen}
      />
    </DeliveryStack.Navigator>
  );
}

// Main App Navigator
export default function AppNavigator() {
  const { isAuthenticated, user, loading } = useAuth();

  // Show splash while loading auth state
  if (loading) {
    return <SplashScreen onFinish={() => { }} />;
  }

  return (
    <NavigationContainer>
      {!isAuthenticated ? (
        <AuthNavigator />
      ) : (
        <ProtectedRoute>
          {(() => {
            if (user?.role === 'admin') {
              return <AdminNavigator />;
            }

            if (user?.role === 'restaurant') {
              return <RestaurantNavigator />;
            }

            if (user?.role === 'delivery') {
              return <DeliveryNavigator />;
            }

            return <MainNavigator />;
          })()}
        </ProtectedRoute>
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerUserInfo: {
    marginLeft: 10,
  },
  headerGreeting: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  adminGreeting: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  logoutButton: {
    marginRight: 15,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 8,
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  adminLogoutButton: {
    marginRight: 15,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#E74C3C',
    borderRadius: 8,
  },
  adminLogoutText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  cartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    opacity: 0.6,
  },
  cartButtonActive: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    opacity: 1,
  },
  cartIcon: {
    fontSize: 18,
  },
  cartBadge: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
    marginLeft: 6,
  },
  cartBadgeText: {
    color: '#FF7A00',
    fontSize: 12,
    fontWeight: 'bold',
  },
  profileButton: {
    marginRight: 8,
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
  },
  adminProfileButton: {
    marginRight: 8,
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
  },
  profileIcon: {
    fontSize: 18,
  },
});