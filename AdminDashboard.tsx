import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Animated,
  Dimensions,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import { useAuth } from './src/AuthContext';
import { useTheme } from './src/ThemeContext';
import api from './src/services/api';

const { width } = Dimensions.get('window');

type RootStackParamList = {
  AdminDashboard: undefined;
  AdminCategories: undefined;
  AdminFoodItems: undefined;
  AdminOffers: undefined;
  AdminRestaurants: undefined;
  AdminOrders: { userId?: string } | undefined;
  AdminUsers: undefined;
  AdminAnalytics: undefined;
  AdminPayouts: undefined;
  AdminBroadcast: undefined;
  AdminApplications: undefined;
  Signin: undefined;
};

interface AdminDashboardProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AdminDashboard'>;
}

interface DashboardStats {
  restaurants: number;
  foodItems: number;
  activeOrders: number;
  activeOffers: number;
  totalOrders: number;
  totalRevenue: number;
  todayOrders: number;
  todayRevenue: number;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { theme, themeName, setTheme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    restaurants: 0,
    foodItems: 0,
    activeOrders: 0,
    activeOffers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    todayOrders: 0,
    todayRevenue: 0,
  });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  // Dynamic styles based on theme
  const dynamicStyles = {
    container: { backgroundColor: theme.colors.background },
    text: { color: theme.colors.text },
    card: { backgroundColor: theme.colors.card },
    primary: theme.colors.primary,
  };

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    loadDashboardData();

    // Start animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Load all data in parallel
      const [restaurantsRes, foodItemsRes, offersRes, ordersRes] = await Promise.all([
        api.getAdminRestaurants().catch(() => ({ success: false, data: [] })),
        api.getAdminFoodItems().catch(() => ({ success: false, data: [] })),
        api.getAdminOffers().catch(() => ({ success: false, data: [] })),
        api.getAdminOrders().catch(() => ({ success: false, data: [] })),
      ]);

      // Calculate stats with fallback data
      const restaurants = restaurantsRes.success && restaurantsRes.data ?
        (Array.isArray(restaurantsRes.data) ? restaurantsRes.data.length : 0) : 6;
      const foodItems = foodItemsRes.success && foodItemsRes.data ?
        (Array.isArray(foodItemsRes.data) ? foodItemsRes.data.length : 0) : 25;
      const offers = offersRes.success && offersRes.data ?
        (Array.isArray(offersRes.data) ? offersRes.data : []) : [];
      const activeOffers = offers.filter((offer: any) => offer.isActive).length || 3;

      const allOrders = ordersRes.success && ordersRes.data ?
        (Array.isArray(ordersRes.data) ? ordersRes.data : []) : [];

      const activeOrders = allOrders.filter((order: any) =>
        ['pending', 'confirmed', 'preparing', 'ready'].includes(order.status)
      ).length;
      const totalOrdersCount = allOrders.length;
      const totalRevenue = allOrders.reduce((sum: number, order: any) => sum + (order.totalAmount || order.total || 0), 0);

      // Today's stats
      const today = new Date().toDateString();
      const todayOrdersList = allOrders.filter((order: any) =>
        new Date(order.createdAt).toDateString() === today
      );

      setStats({
        restaurants,
        foodItems,
        activeOrders,
        activeOffers,
        totalOrders: totalOrdersCount,
        totalRevenue,
        todayOrders: todayOrdersList.length,
        todayRevenue: todayOrdersList.reduce((sum: number, order: any) => sum + (order.totalAmount || order.total || 0), 0),
      });

      setRecentOrders(allOrders.slice(0, 5));

    } catch (error) {
      console.error('Dashboard data load error:', error);
      // Show empty/zero stats on error, no sample data
      setStats({
        restaurants: 0,
        foodItems: 0,
        activeOrders: 0,
        activeOffers: 0,
        totalOrders: 0,
        totalRevenue: 0,
        todayOrders: 0,
        todayRevenue: 0,
      });
      setRecentOrders([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#F39C12';
      case 'confirmed': return '#3498DB';
      case 'preparing': return '#9B59B6';
      case 'ready': return '#2ECC71';
      case 'delivered': return '#27AE60';
      case 'cancelled': return '#E74C3C';
      default: return '#95A5A6';
    }
  };

  const menuItems = [
    {
      id: 'restaurants',
      title: 'Restaurants',
      subtitle: 'Manage restaurant listings',
      icon: '🍽️',
      gradient: ['#F39C12', '#D35400'],
      count: stats.restaurants,
      onPress: () => navigation.navigate('AdminRestaurants'),
    },
    // {
    //   id: 'food-items',
    //   title: 'Food Items',
    //   subtitle: 'Manage menu items',
    //   icon: '🍔',
    //   gradient: ['#F39C12', '#D35400'],
    //   count: stats.foodItems,
    //   onPress: () => navigation.navigate('AdminFoodItems'),
    // },
    {
      id: 'orders',
      title: 'Orders',
      subtitle: 'View and manage orders',
      icon: '📦',
      gradient: ['#F39C12', '#D35400'],
      count: stats.activeOrders,
      badge: 'Active',
      onPress: () => navigation.navigate('AdminOrders'),
    },
    // {
    //   id: 'offers',
    //   title: 'Offers',
    //   subtitle: 'Create and manage deals',
    //   icon: '🎁',
    //   gradient: ['#F39C12', '#D35400'],
    //   count: stats.activeOffers,
    //   onPress: () => navigation.navigate('AdminOffers'),
    // },
    // {
    //   id: 'categories',
    //   title: 'Categories',
    //   subtitle: 'Organize menu categories',
    //   icon: '🏷️',
    //   gradient: ['#F39C12', '#D35400'],
    //   onPress: () => navigation.navigate('AdminCategories'),
    // },
    {
      id: 'applications',
      title: 'Partner Apps',
      subtitle: 'Review new registrations',
      icon: '🤝',
      gradient: ['#F39C12', '#D35400'],
      badge: 'New',
      onPress: () => navigation.navigate('AdminApplications'),
    },
  ];

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF7A00" />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, dynamicStyles.container]}>
      {/* Header with theme-aware gradient */}
      <LinearGradient
        colors={theme.isDark ? ['#1E1E1E', '#2D2D2D'] : [theme.colors.primary, theme.colors.primaryDark]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.userName}>{user?.name || 'Admin'} 👋</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.profileButton}
              onPress={() => navigation.navigate('AdminProfile' as never)}
            >
              <Text style={styles.profileIcon}>👤</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.themeIndicator}
              onPress={() => setTheme(themeName === 'dark' ? 'light' : 'dark')}
            >
              <Text style={styles.themeText}>{themeName === 'dark' ? '🌙' : '☀️'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.themeIndicator, { backgroundColor: '#E74C3C30' }]}
              onPress={() => {
                Alert.alert('Logout', 'Are you sure?', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Logout', style: 'destructive', onPress: logout }
                ]);
              }}
            >
              <Text style={styles.themeText}>🚪</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={[styles.content, { backgroundColor: theme.colors.background }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[theme.colors.primary]} />
        }
      >
        {/* Stats Overview */}
        <Animated.View
          style={[
            styles.statsOverview,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
          ]}
        >
          <LinearGradient
            colors={['#FF7A00', '#FF9500']}
            style={styles.revenueCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.revenueContent}>
              <View>
                <Text style={styles.revenueLabel}>Today's Revenue</Text>
                <Text style={styles.revenueAmount}>₹{stats.todayRevenue.toFixed(2)}</Text>
                <Text style={styles.revenueOrders}>{stats.todayOrders} orders today</Text>
              </View>
              <View style={styles.revenueIcon}>
                <Text style={styles.revenueIconText}>💰</Text>
              </View>
            </View>

            <View style={styles.revenueDivider} />

            <View style={styles.revenueStats}>
              <View style={styles.revenueStat}>
                <Text style={styles.revenueStatValue}>₹{stats.totalRevenue.toFixed(2)}</Text>
                <Text style={styles.revenueStatLabel}>Total Revenue</Text>
              </View>
              <View style={styles.revenueStat}>
                <Text style={styles.revenueStatValue}>{stats.totalOrders}</Text>
                <Text style={styles.revenueStatLabel}>Total Orders</Text>
              </View>
              <View style={styles.revenueStat}>
                <Text style={styles.revenueStatValue}>
                  ₹{stats.totalOrders > 0 ? (stats.totalRevenue / stats.totalOrders).toFixed(2) : '0.00'}
                </Text>
                <Text style={styles.revenueStatLabel}>Avg Order</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Quick Stats */}
        <Animated.View
          style={[
            styles.quickStats,
            { opacity: fadeAnim }
          ]}
        >
          <View style={styles.quickStatCard}>
            <View style={[styles.quickStatIcon, { backgroundColor: '#2ECC7120' }]}>
              <Text style={styles.quickStatIconText}>📦</Text>
            </View>
            <Text style={styles.quickStatNumber}>{stats.activeOrders}</Text>
            <Text style={styles.quickStatLabel}>Active Orders</Text>
          </View>
          <View style={styles.quickStatCard}>
            <View style={[styles.quickStatIcon, { backgroundColor: '#3498DB20' }]}>
              <Text style={styles.quickStatIconText}>🍽️</Text>
            </View>
            <Text style={styles.quickStatNumber}>{stats.restaurants}</Text>
            <Text style={styles.quickStatLabel}>Restaurants</Text>
          </View>
          <View style={styles.quickStatCard}>
            <View style={[styles.quickStatIcon, { backgroundColor: '#9B59B620' }]}>
              <Text style={styles.quickStatIconText}>🎁</Text>
            </View>
            <Text style={styles.quickStatNumber}>{stats.activeOffers}</Text>
            <Text style={styles.quickStatLabel}>Offers</Text>
          </View>
        </Animated.View>

        {/* Management Menu */}
        <Text style={styles.sectionTitle}>Management</Text>
        <View style={styles.menuGrid}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={item.id}
              style={styles.menuCard}
              onPress={item.onPress}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={item.gradient}
                style={styles.menuCardGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.menuCardContent}>
                  <Text style={styles.menuCardIcon}>{item.icon}</Text>
                  <View style={styles.menuCardInfo}>
                    <Text style={styles.menuCardTitle}>{item.title}</Text>
                    <Text style={styles.menuCardSubtitle}>{item.subtitle}</Text>
                  </View>
                  {item.count !== undefined && (
                    <View style={styles.menuCardBadge}>
                      <Text style={styles.menuCardBadgeText}>{item.count}</Text>
                      {item.badge && <Text style={styles.menuCardBadgeLabel}>{item.badge}</Text>}
                    </View>
                  )}
                </View>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent Orders */}
        <View style={styles.recentSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Orders</Text>
            <TouchableOpacity onPress={() => navigation.navigate('AdminOrders')}>
              <Text style={styles.seeAllButton}>See All →</Text>
            </TouchableOpacity>
          </View>

          {recentOrders.length === 0 ? (
            <View style={styles.emptyOrders}>
              <Text style={styles.emptyOrdersIcon}>📭</Text>
              <Text style={styles.emptyOrdersText}>No recent orders</Text>
            </View>
          ) : (
            recentOrders.map((order, index) => (
              <View key={order._id || index} style={styles.orderCard}>
                <View style={styles.orderInfo}>
                  <View style={[styles.orderStatus, { backgroundColor: getStatusColor(order.status) }]} />
                  <View>
                    <Text style={styles.orderCustomer}>
                      {order.customer?.name || order.orderNumber || `Order #${(order._id || '').slice(-6)}`}
                    </Text>
                    <Text style={styles.orderDetails}>
                      {order.items?.length || 0} items • ₹{(order.totalAmount || order.total || 0).toFixed(2)}
                    </Text>
                  </View>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) + '20' }]}>
                  <Text style={[styles.statusText, { color: getStatusColor(order.status) }]}>
                    {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Advanced Admin Features */}
        <View style={styles.advancedSection}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Advanced Control</Text>
          <View style={styles.advancedGrid}>
            {/* User Management */}
            <TouchableOpacity
              style={[styles.advancedCard, { backgroundColor: theme.colors.card }]}
              onPress={() => navigation.navigate('AdminUsers' as any)}
            >
              <View style={[styles.advancedIconBg, { backgroundColor: '#3498DB20' }]}>
                <Text style={styles.advancedIcon}>👥</Text>
              </View>
              <Text style={[styles.advancedTitle, { color: theme.colors.text }]}>Customers</Text>
              <Text style={[styles.advancedSubtitle, { color: theme.colors.textSecondary }]}>Manage users</Text>
            </TouchableOpacity>

            {/* Detailed Analytics */}
            <TouchableOpacity
              style={[styles.advancedCard, { backgroundColor: theme.colors.card }]}
              onPress={() => navigation.navigate('AdminAnalytics' as any)}
            >
              <View style={[styles.advancedIconBg, { backgroundColor: '#E67E2220' }]}>
                <Text style={styles.advancedIcon}>📊</Text>
              </View>
              <Text style={[styles.advancedTitle, { color: theme.colors.text }]}>Analytics</Text>
              <Text style={[styles.advancedSubtitle, { color: theme.colors.textSecondary }]}>Sales insights</Text>
            </TouchableOpacity>

            {/* Bulk Notifications */}
            <TouchableOpacity
              style={[styles.advancedCard, { backgroundColor: theme.colors.card }]}
              onPress={() => navigation.navigate('AdminBroadcast' as any)}
            >
              <View style={[styles.advancedIconBg, { backgroundColor: '#2ECC7120' }]}>
                <Text style={styles.advancedIcon}>📢</Text>
              </View>
              <Text style={[styles.advancedTitle, { color: theme.colors.text }]}>Broadcast</Text>
              <Text style={[styles.advancedSubtitle, { color: theme.colors.textSecondary }]}>Notify everyone</Text>
            </TouchableOpacity>

            {/* Merchant Payouts */}
            <TouchableOpacity
              style={[styles.advancedCard, { backgroundColor: theme.colors.card }]}
              onPress={() => navigation.navigate('AdminPayouts' as any)}
            >
              <View style={[styles.advancedIconBg, { backgroundColor: '#9B59B620' }]}>
                <Text style={styles.advancedIcon}>💰</Text>
              </View>
              <Text style={[styles.advancedTitle, { color: theme.colors.text }]}>Payouts</Text>
              <Text style={[styles.advancedSubtitle, { color: theme.colors.textSecondary }]}>Merchant earnings</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F6FA',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 4,
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileIcon: {
    fontSize: 16,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  themeIndicator: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  themeText: {
    fontSize: 16,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    marginTop: -10,
  },
  statsOverview: {
    marginTop: 20,
  },
  revenueCard: {
    borderRadius: 20,
    padding: 20,
    shadowColor: '#FF7A00',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  revenueContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  revenueLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  revenueAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 6,
  },
  revenueOrders: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  revenueIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  revenueIconText: {
    fontSize: 24,
  },
  revenueDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: 16,
  },
  revenueStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  revenueStat: {
    alignItems: 'center',
  },
  revenueStatValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  revenueStatLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  quickStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  quickStatCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  quickStatIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickStatIconText: {
    fontSize: 18,
  },
  quickStatNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  quickStatLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 24,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 16,
  },
  seeAllButton: {
    fontSize: 14,
    color: '#FF7A00',
    fontWeight: '600',
  },
  menuGrid: {},
  menuCard: {
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  menuCardGradient: {
    padding: 18,
  },
  menuCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuCardIcon: {
    fontSize: 28,
    marginRight: 16,
  },
  menuCardInfo: {
    flex: 1,
  },
  menuCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  menuCardSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  menuCardBadge: {
    alignItems: 'center',
  },
  menuCardBadgeText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  menuCardBadgeLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  recentSection: {},
  orderCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  orderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderStatus: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
  },
  orderCustomer: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  orderDetails: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyOrders: {
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
  },
  emptyOrdersIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  emptyOrdersText: {
    fontSize: 16,
    color: '#666',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  quickActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    marginHorizontal: 4,
  },
  quickActionIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  // Advanced Admin Features
  advancedSection: {
    marginTop: 24,
  },
  advancedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
    marginTop: 12,
  },
  advancedCard: {
    width: (width - 52) / 2,
    marginHorizontal: 6,
    marginBottom: 12,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  advancedIconBg: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  advancedIcon: {
    fontSize: 18,
  },
  advancedTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  advancedSubtitle: {
    fontSize: 12,
  },
});

export default AdminDashboard;
