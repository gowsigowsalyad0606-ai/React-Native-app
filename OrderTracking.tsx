import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
  RefreshControl,
  Linking,
  Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import api from './src/services/api';
import { Colors, Spacing, BorderRadius } from './src/theme';
import ReviewModal from './ReviewModal';

type RootStackParamList = {
  OrderTracking: { orderId: string };
};

interface OrderTrackingProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'OrderTracking'>;
  route: RouteProp<RootStackParamList, 'OrderTracking'>;
}

interface OrderDetails {
  _id: string;
  orderNumber: string;
  status: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  totalAmount: number;
  deliveryAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
  restaurant?: {
    name: string;
    phone?: string;
  };
  restaurantName?: string; // Alternative property name from some API responses
  estimatedDeliveryTime?: string;
  createdAt: string;
}

const orderSteps = [
  { key: 'pending', label: 'Order Placed', icon: '📝', description: 'Your order has been received' },
  { key: 'confirmed', label: 'Confirmed', icon: '✅', description: 'Restaurant confirmed your order' },
  { key: 'preparing', label: 'Preparing', icon: '👨‍🍳', description: 'Chef is preparing your food' },
  { key: 'ready', label: 'Ready', icon: '🍽️', description: 'Order is ready for pickup' },
  { key: 'out_for_delivery', label: 'On the Way', icon: '🛵', description: 'Delivery partner is on the way' },
  { key: 'delivered', label: 'Delivered', icon: '🎉', description: 'Enjoy your meal!' },
];

const OrderTracking: React.FC<OrderTrackingProps> = ({ navigation, route }) => {
  const { orderId } = route.params;
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [canReview, setCanReview] = useState(false);

  // Animation values
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchOrderDetails();
    startPulseAnimation();
  }, [orderId]);

  useEffect(() => {
    if (order) {
      animateProgress();
    }
  }, [order?.status]);

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const animateProgress = () => {
    const currentStepIndex = orderSteps.findIndex(step => step.key === order?.status);
    const progress = currentStepIndex >= 0 ? (currentStepIndex + 1) / orderSteps.length : 0;

    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 1000,
      useNativeDriver: false,
    }).start();
  };

  const fetchOrderDetails = async () => {
    try {
      setError(null);
      const response = await api.getOrder(orderId);

      if (response.success) {
        setOrder(response.data);
      } else {
        // Use mock data for demo
        setOrder({
          _id: orderId,
          orderNumber: `ORD-${orderId.substring(0, 6).toUpperCase()}`,
          status: 'preparing',
          items: [
            { name: 'Classic Burger', quantity: 2, price: 12.99 },
            { name: 'French Fries', quantity: 1, price: 4.99 },
            { name: 'Coca Cola', quantity: 2, price: 2.99 },
          ],
          totalAmount: 36.95,
          deliveryAddress: {
            street: '123 Main Street',
            city: 'New York',
            state: 'NY',
            zipCode: '10001',
          },
          restaurant: {
            name: 'Burger Palace',
            phone: '+1-555-0101',
          },
          estimatedDeliveryTime: '25-30 min',
          createdAt: new Date().toISOString(),
        });
      }
    } catch (err: any) {
      console.error('Fetch order error:', err);
      setError('Failed to load order details');
      // No mock data fallback - show error instead
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrderDetails();
  };

  const handleCancelOrder = async () => {
    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order? If paid, a refund will be processed.',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              const response = await api.refundOrder(orderId, 'requested_by_user');
              if (response.success) {
                Alert.alert('Success', 'Order cancelled and refund processed.');
                fetchOrderDetails(); // Refresh details
              } else {
                Alert.alert('Error', response.message || 'Failed to cancel order');
              }
            } catch (error: any) {
              Alert.alert('Error', error.message || 'An error occurred during cancellation');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleContactRestaurant = () => {
    if (order?.restaurant?.phone) {
      Linking.openURL(`tel:${order.restaurant.phone}`);
    }
  };

  const getCurrentStepIndex = () => {
    if (!order) return 0;
    const index = orderSteps.findIndex(step => step.key === order.status);
    return index >= 0 ? index : 0;
  };

  const isStepComplete = (stepIndex: number) => {
    return stepIndex <= getCurrentStepIndex();
  };

  const isCurrentStep = (stepIndex: number) => {
    return stepIndex === getCurrentStepIndex();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading order details...</Text>
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorEmoji}>😕</Text>
        <Text style={styles.errorTitle}>Order Not Found</Text>
        <Text style={styles.errorMessage}>We couldn't find this order.</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => navigation.goBack()}>
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
      }
    >
      {/* Header Card */}
      <LinearGradient
        colors={[Colors.primary, Colors.primaryLight]}
        style={styles.headerCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.headerContent}>
          <Text style={styles.orderNumber}>Order #{order.orderNumber}</Text>
          <Text style={styles.restaurantName}>{order.restaurant?.name || order.restaurantName || 'Restaurant'}</Text>
          <View style={styles.estimatedTime}>
            <Animated.View style={[styles.estimatedIcon, { transform: [{ scale: pulseAnim }] }]}>
              <Text style={styles.estimatedIconText}>⏱️</Text>
            </Animated.View>
            <Text style={styles.estimatedText}>
              Est. Delivery: {order.estimatedDeliveryTime || '30-40 min'}
            </Text>
          </View>
        </View>
      </LinearGradient>

      {/* Progress Bar */}
      <View style={styles.progressSection}>
        <View style={styles.progressBar}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
      </View>

      {/* Order Steps */}
      <View style={styles.stepsCard}>
        <Text style={styles.sectionTitle}>Order Status</Text>
        {orderSteps.map((step, index) => (
          <View key={step.key} style={styles.stepRow}>
            <View style={styles.stepIndicator}>
              <View
                style={[
                  styles.stepDot,
                  isStepComplete(index) && styles.stepDotComplete,
                  isCurrentStep(index) && styles.stepDotCurrent,
                ]}
              >
                {isStepComplete(index) ? (
                  <Animated.Text
                    style={[
                      styles.stepIcon,
                      isCurrentStep(index) && { transform: [{ scale: pulseAnim }] },
                    ]}
                  >
                    {step.icon}
                  </Animated.Text>
                ) : (
                  <View style={styles.stepDotInner} />
                )}
              </View>
              {index < orderSteps.length - 1 && (
                <View
                  style={[
                    styles.stepLine,
                    isStepComplete(index + 1) && styles.stepLineComplete,
                  ]}
                />
              )}
            </View>
            <View style={styles.stepContent}>
              <Text
                style={[
                  styles.stepLabel,
                  isStepComplete(index) && styles.stepLabelComplete,
                  isCurrentStep(index) && styles.stepLabelCurrent,
                ]}
              >
                {step.label}
              </Text>
              <Text style={styles.stepDescription}>{step.description}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Order Items */}
      <View style={styles.itemsCard}>
        <Text style={styles.sectionTitle}>Order Items</Text>
        {order.items.map((item, index) => (
          <View key={`item-${index}`} style={styles.itemRow}>
            <View style={styles.itemQuantity}>
              <Text style={styles.itemQuantityText}>{item.quantity}x</Text>
            </View>
            <Text style={styles.itemName}>{item.name}</Text>
            <Text style={styles.itemPrice}>₹{((item.price || 0) * item.quantity).toFixed(2)}</Text>
          </View>
        ))}
        <View style={styles.divider} />
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalAmount}>₹{(order.totalAmount || 0).toFixed(2)}</Text>
        </View>
      </View>

      {/* Delivery Address */}
      <View style={styles.addressCard}>
        <Text style={styles.sectionTitle}>📍 Delivery Address</Text>
        <Text style={styles.addressText}>
          {order.deliveryAddress.street}, {order.deliveryAddress.city},{' '}
          {order.deliveryAddress.state} {order.deliveryAddress.zipCode}
        </Text>
      </View>

      {/* Contact Button */}
      <TouchableOpacity style={styles.contactButton} onPress={handleContactRestaurant}>
        <Text style={styles.contactIcon}>📞</Text>
        <Text style={styles.contactText}>Contact Restaurant</Text>
      </TouchableOpacity>

      {/* Help Link */}
      <TouchableOpacity style={styles.helpLink}>
        <Text style={styles.helpLinkText}>Need help with your order?</Text>
      </TouchableOpacity>

      {/* Cancel Order Button */}
      {order.status !== 'delivered' && order.status !== 'cancelled' && (
        <TouchableOpacity
          style={[styles.contactButton, { backgroundColor: '#E74C3C', marginTop: 10 }]}
          onPress={handleCancelOrder}
        >
          <Text style={styles.contactIcon}>🚫</Text>
          <Text style={styles.contactText}>Cancel Order</Text>
        </TouchableOpacity>
      )}

      {/* Review Button - Show for delivered orders */}
      {order.status === 'delivered' && (
        <TouchableOpacity
          style={[styles.contactButton, { backgroundColor: '#2ECC71', marginTop: 10 }]}
          onPress={() => setShowReviewModal(true)}
        >
          <Text style={styles.contactIcon}>⭐</Text>
          <Text style={styles.contactText}>Rate Your Order</Text>
        </TouchableOpacity>
      )}

      {/* Review Modal */}
      <ReviewModal
        visible={showReviewModal}
        orderId={orderId}
        restaurantName={order.restaurant?.name || order.restaurantName || 'Restaurant'}
        onClose={() => setShowReviewModal(false)}
        onSuccess={() => fetchOrderDetails()}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  contentContainer: {
    padding: Spacing.base,
    paddingBottom: Spacing['3xl'],
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: Spacing.md,
    color: Colors.textSecondary,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  errorEmoji: {
    fontSize: 60,
    marginBottom: Spacing.base,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  errorMessage: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  retryButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  retryButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  headerCard: {
    borderRadius: BorderRadius['2xl'],
    padding: Spacing.xl,
    marginBottom: Spacing.base,
  },
  headerContent: {
    alignItems: 'center',
  },
  orderNumber: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: Spacing.xs,
  },
  restaurantName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.white,
    marginBottom: Spacing.md,
  },
  estimatedTime: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  estimatedIcon: {
    marginRight: Spacing.sm,
  },
  estimatedIconText: {
    fontSize: 18,
  },
  estimatedText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  progressSection: {
    marginBottom: Spacing.lg,
  },
  progressBar: {
    height: 6,
    backgroundColor: Colors.gray200,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.secondary,
    borderRadius: BorderRadius.full,
  },
  stepsCard: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.base,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  stepRow: {
    flexDirection: 'row',
    marginBottom: Spacing.base,
  },
  stepIndicator: {
    alignItems: 'center',
    marginRight: Spacing.base,
  },
  stepDot: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.gray200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepDotComplete: {
    backgroundColor: Colors.secondary,
  },
  stepDotCurrent: {
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 6,
  },
  stepDotInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.gray400,
  },
  stepIcon: {
    fontSize: 20,
  },
  stepLine: {
    width: 2,
    height: 30,
    backgroundColor: Colors.gray200,
    marginTop: Spacing.xs,
  },
  stepLineComplete: {
    backgroundColor: Colors.secondary,
  },
  stepContent: {
    flex: 1,
    paddingTop: Spacing.xs,
  },
  stepLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textMuted,
    marginBottom: 2,
  },
  stepLabelComplete: {
    color: Colors.secondary,
  },
  stepLabelCurrent: {
    color: Colors.primary,
  },
  stepDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  itemsCard: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.base,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  itemQuantity: {
    backgroundColor: Colors.primary,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  itemQuantityText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  itemName: {
    flex: 1,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.gray200,
    marginVertical: Spacing.md,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  totalAmount: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  addressCard: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.base,
  },
  addressText: {
    fontSize: 16,
    color: Colors.textSecondary,
    lineHeight: 24,
  },
  contactButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.secondary,
    padding: Spacing.base,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.base,
  },
  contactIcon: {
    fontSize: 18,
    marginRight: Spacing.sm,
  },
  contactText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  helpLink: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  helpLinkText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});

export default OrderTracking;
