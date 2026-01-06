import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  ScrollView,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useStripe } from '@stripe/stripe-react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { CartItem } from './CartContext';
import { useCart } from './CartContext';
import api from './src/services/api';
import OffersService from './src/services/offersService';

type RootStackParamList = {
  OrderSummary: { restaurantName: string; items: CartItem[]; total: number };
  RestaurantList: undefined;
};

interface OrderSummaryProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'OrderSummary'>;
  route: RouteProp<RootStackParamList, 'OrderSummary'>;
}

const OrderSummary: React.FC<OrderSummaryProps> = ({ navigation, route }) => {
  const { restaurantName, items, total } = route.params;
  const { loading, appliedOffer, availableOffers, applyOffer, removeOffer, clearCart } = useCart();
  const [loadingOrder, setLoading] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'card' | 'upi' | 'cash'>('card');

  const deliveryFee = 2.99;
  const tax = total * 0.08; // 8% tax
  const finalTotal = total + deliveryFee + tax;

  const { initPaymentSheet, presentPaymentSheet } = useStripe();

  const handlePlaceOrder = async () => {
    try {
      setLoading(true);

      // 1. Create the order on the backend
      // Get restaurantId from the first item in cart (all items should be from same restaurant)
      const restaurantId = items[0]?.restaurantId || 'unknown';
      const orderData = {
        restaurantId: restaurantId,
        items: items.map(item => ({
          menuItemId: item.menuItemId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
        })),
        subtotal: total,
        deliveryFee,
        tax,
        total: finalTotal,
        deliveryAddress: {
          street: '123 Food Street',
          city: 'Downtown City',
          state: 'ST',
          zipCode: '12345'
        },
        paymentMethod: {
          type: selectedPaymentMethod,
          status: 'pending'
        },
        estimatedDeliveryTime: new Date(Date.now() + 30 * 60000), // 30 mins from now
      };

      const orderResponse = await api.createOrder(orderData);
      if (!orderResponse.success) {
        throw new Error(orderResponse.message || 'Failed to create order');
      }

      const orderId = orderResponse.data._id;
      const isMockOrder = orderId.startsWith('mock-');

      // 2. Handle Payment logic based on method
      if ((selectedPaymentMethod === 'card' || selectedPaymentMethod === 'upi') && !isMockOrder) {
        // Stripe Flow
        const paymentIntentResponse = await api.createPaymentIntent(orderId);
        if (!paymentIntentResponse.success) {
          throw new Error(paymentIntentResponse.message || 'Failed to initialize payment');
        }

        const { clientSecret } = paymentIntentResponse;

        // Initialize Payment Sheet
        const { error: initError } = await initPaymentSheet({
          paymentIntentClientSecret: clientSecret,
          merchantDisplayName: 'FoodBuddy',
          // For UPI, you might need to specify some options, but automatic_payment_methods handles it
          defaultBillingDetails: {
            name: 'Customer Name',
          }
        });

        if (initError) {
          throw new Error(initError.message);
        }

        // Present Payment Sheet
        const { error: paymentError } = await presentPaymentSheet();

        if (paymentError) {
          if (paymentError.code === 'Canceled') {
            return;
          }
          throw new Error(paymentError.message);
        }

        // Confirm Payment on Backend
        await api.confirmPayment(orderId, paymentIntentResponse.clientSecret.split('_secret')[0]);
      } else {
        // COD Flow - nothing to do with Stripe
      }

      // Clear the cart after successful order
      clearCart();

      // Final success UI
      Alert.alert(
        '🎉 Order Successful!',
        selectedPaymentMethod === 'cash'
          ? 'Your order has been placed. Please pay cash on delivery.'
          : 'Your payment was successful and your order is being prepared!',
        [
          {
            text: 'Track Order',
            onPress: () => {
              navigation.navigate('OrderTracking' as any, { orderId });
            }
          }
        ]
      );
    } catch (error: any) {
      console.error('Checkout error:', error);
      Alert.alert('Checkout Failed', error.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const renderOrderItem = ({ item }: { item: CartItem }) => (
    <View style={styles.orderItem}>
      <View style={styles.itemImageContainer}>
        <Image source={{ uri: item.image }} style={styles.itemImage} />
        <View style={styles.quantityBadge}>
          <Text style={styles.quantityText}>x{item.quantity}</Text>
        </View>
      </View>
      <View style={styles.itemDetails}>
        <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.itemQuantity}>Qty: {item.quantity}</Text>
      </View>
      <View style={styles.itemPriceContainer}>
        <Text style={styles.itemPrice}>₹{((item.price || 0) * item.quantity).toFixed(2)}</Text>
        <Text style={styles.itemUnitPrice}>₹{(item.price || 0).toFixed(2)} each</Text>
      </View>
    </View>
  );

  const renderPriceBreakdown = () => (
    <View style={styles.priceBreakdown}>
      <View style={styles.priceRow}>
        <Text style={styles.priceLabel}>Subtotal</Text>
        <Text style={styles.priceValue}>₹{(total || 0).toFixed(2)}</Text>
      </View>
      <View style={styles.priceRow}>
        <Text style={styles.priceLabel}>Delivery Fee</Text>
        <Text style={styles.priceValue}>₹{(deliveryFee || 0).toFixed(2)}</Text>
      </View>
      <View style={styles.priceRow}>
        <Text style={styles.priceLabel}>Tax</Text>
        <Text style={styles.priceValue}>₹{(tax || 0).toFixed(2)}</Text>
      </View>
      <View style={[styles.priceRow, styles.totalRow]}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>₹{(finalTotal || 0).toFixed(2)}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#FF7A00', '#FF9500']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text style={styles.headerEmoji}>🎉</Text>
        <Text style={styles.headerTitle}>Order Summary</Text>
        <Text style={styles.headerSubtitle}>Review your delicious selection</Text>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.restaurantCard}>
          <Text style={styles.restaurantLabel}>Delivering from</Text>
          <Text style={styles.restaurantName}>{restaurantName}</Text>
          <View style={styles.deliveryInfo}>
            <Text style={styles.deliveryTime}>🕒 Estimated delivery: 25-30 mins</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Order ({items.length} items)</Text>
          <FlatList
            data={items}
            renderItem={renderOrderItem}
            keyExtractor={(item) => item._id}
            scrollEnabled={false}
            contentContainerStyle={styles.orderList}
          />
        </View>

        {renderPriceBreakdown()}

        {/* Offers Section */}
        {availableOffers.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Available Offers</Text>
            {availableOffers.map((offer) => (
              <TouchableOpacity
                key={offer._id}
                style={[
                  styles.offerCard,
                  appliedOffer?.offer._id === offer._id && styles.offerCardApplied
                ]}
                onPress={() => appliedOffer?.offer._id === offer._id ? removeOffer() : applyOffer(offer)}
              >
                <Text style={styles.offerName}>{offer.name}</Text>
                <Text style={styles.offerDescription}>
                  {OffersService.formatOfferText(offer)}
                </Text>
                {appliedOffer?.offer._id === offer._id && (
                  <Text style={styles.offerApplied}>✓ Applied</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {appliedOffer && (
          <View style={styles.appliedOfferSection}>
            <Text style={styles.appliedOfferText}>
              You saved ${appliedOffer.discount.toFixed(2)} with {appliedOffer.offer.name}!
            </Text>
          </View>
        )}

        <View style={styles.deliveryAddressContainer}>
          <Text style={styles.addressTitle}>📍 Delivery Address</Text>
          <Text style={styles.addressText}>
            123 Food Street{'\n'}
            Downtown City, ST 12345{'\n'}
            Phone: (555) 123-4567
          </Text>
        </View>

        <View style={styles.paymentMethodContainer}>
          <Text style={styles.paymentTitle}>💳 Select Payment Method</Text>

          <TouchableOpacity
            style={[styles.paymentOption, selectedPaymentMethod === 'card' && styles.selectedOption]}
            onPress={() => setSelectedPaymentMethod('card')}
          >
            <Text style={styles.optionIcon}>💳</Text>
            <View style={styles.optionDetails}>
              <Text style={styles.optionText}>Credit/Debit Card</Text>
              <Text style={styles.optionSubtext}>Pay securely with Stripe</Text>
            </View>
            <View style={[styles.radio, selectedPaymentMethod === 'card' && styles.radioSelected]} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.paymentOption, selectedPaymentMethod === 'upi' && styles.selectedOption]}
            onPress={() => setSelectedPaymentMethod('upi')}
          >
            <Text style={styles.optionIcon}>📱</Text>
            <View style={styles.optionDetails}>
              <Text style={styles.optionText}>UPI</Text>
              <Text style={styles.optionSubtext}>Google Pay, PhonePe, etc.</Text>
            </View>
            <View style={[styles.radio, selectedPaymentMethod === 'upi' && styles.radioSelected]} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.paymentOption, selectedPaymentMethod === 'cash' && styles.selectedOption]}
            onPress={() => setSelectedPaymentMethod('cash')}
          >
            <Text style={styles.optionIcon}>💵</Text>
            <View style={styles.optionDetails}>
              <Text style={styles.optionText}>Cash on Delivery</Text>
              <Text style={styles.optionSubtext}>Pay when you receive your food</Text>
            </View>
            <View style={[styles.radio, selectedPaymentMethod === 'cash' && styles.radioSelected]} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.finalTotal}>
          <Text style={styles.finalTotalLabel}>Total to Pay</Text>
          <Text style={styles.finalTotalAmount}>${finalTotal.toFixed(2)}</Text>
        </View>

        <TouchableOpacity
          style={styles.placeOrderButton}
          onPress={handlePlaceOrder}
          activeOpacity={0.9}
          disabled={loadingOrder}
        >
          <LinearGradient
            colors={['#2ECC71', '#27AE60']}
            style={styles.placeOrderGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            {loadingOrder ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.placeOrderText}>Place Order</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: 'hidden',
  },
  headerGradient: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 5,
    fontFamily: 'Poppins-Bold',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    opacity: 0.9,
    fontFamily: 'Poppins-Regular',
  },
  scrollContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 25,
    marginBottom: 15,
    fontFamily: 'Poppins-Bold',
  },
  orderItem: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 15,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
    marginRight: 15,
    backgroundColor: '#F8F8F8',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
    fontFamily: 'Poppins-Bold',
  },
  itemDetails: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
    fontFamily: 'Poppins-Regular',
  },
  itemPrice: {
    fontSize: 16,
    color: '#FF7A00',
    fontWeight: 'bold',
    fontFamily: 'Poppins-Bold',
  },
  quantityBadge: {
    backgroundColor: '#FF7A00',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 10,
  },
  quantityText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: 'Poppins-Bold',
  },
  priceBreakdown: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  priceLabel: {
    fontSize: 16,
    color: '#666',
    fontFamily: 'Poppins-Regular',
  },
  priceValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
    fontFamily: 'Poppins-Bold',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 15,
    borderTopWidth: 2,
    borderTopColor: '#FF7A00',
  },
  totalLabel: {
    fontSize: 18,
    color: '#333',
    fontWeight: 'bold',
    fontFamily: 'Poppins-Bold',
  },
  totalValue: {
    fontSize: 20,
    color: '#FF7A00',
    fontWeight: 'bold',
    fontFamily: 'Poppins-Bold',
  },
  deliveryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  deliveryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    fontFamily: 'Poppins-Bold',
  },
  deliveryAddress: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    fontFamily: 'Poppins-Regular',
  },
  restaurantCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  restaurantLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
    fontFamily: 'Poppins-Regular',
  },
  restaurantName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    fontFamily: 'Poppins-Bold',
  },
  deliveryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deliveryTime: {
    fontSize: 14,
    color: '#FF7A00',
    fontFamily: 'Poppins-Regular',
  },
  section: {
    marginBottom: 20,
  },
  orderList: {
    paddingBottom: 10,
  },
  addressTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    fontFamily: 'Poppins-Bold',
  },
  addressText: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    fontFamily: 'Poppins-Regular',
  },
  deliveryAddressContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  paymentMethodContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    marginTop: 10,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  paymentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    fontFamily: 'Poppins-Bold',
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    marginBottom: 10,
    backgroundColor: '#FAFAFA',
  },
  selectedOption: {
    borderColor: '#FF7A00',
    backgroundColor: '#FFF9F3',
  },
  optionIcon: {
    fontSize: 24,
    marginRight: 15,
  },
  optionDetails: {
    flex: 1,
  },
  optionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    fontFamily: 'Poppins-Bold',
  },
  optionSubtext: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'Poppins-Regular',
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#DDD',
    marginLeft: 10,
  },
  radioSelected: {
    borderColor: '#FF7A00',
    backgroundColor: '#FF7A00',
    borderWidth: 5,
  },
  footer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  finalTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  finalTotalLabel: {
    fontSize: 18,
    color: '#333',
    fontWeight: 'bold',
    fontFamily: 'Poppins-Bold',
  },
  finalTotalAmount: {
    fontSize: 22,
    color: '#FF7A00',
    fontWeight: 'bold',
    fontFamily: 'Poppins-Bold',
  },
  placeOrderButton: {
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: '#FF7A00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  placeOrderGradient: {
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeOrderText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'Poppins-Bold',
  },
  offerCard: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  offerCardApplied: {
    borderColor: '#2ECC71',
    backgroundColor: '#F1F9F4',
  },
  offerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    fontFamily: 'Poppins-Bold',
  },
  offerDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    fontFamily: 'Poppins-Regular',
  },
  offerApplied: {
    fontSize: 12,
    color: '#2ECC71',
    fontWeight: 'bold',
    marginTop: 5,
    fontFamily: 'Poppins-Bold',
  },
  appliedOfferSection: {
    backgroundColor: '#F1F9F4',
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#2ECC71',
  },
  appliedOfferText: {
    color: '#27AE60',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    fontFamily: 'Poppins-Bold',
  },
  itemImageContainer: {
    marginRight: 15,
  },
  itemQuantity: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
    fontFamily: 'Poppins-Regular',
  },
  itemPriceContainer: {
    alignItems: 'flex-end',
  },
  itemUnitPrice: {
    fontSize: 12,
    color: '#999',
    fontFamily: 'Poppins-Regular',
  },
  headerEmoji: {
    fontSize: 40,
    textAlign: 'center',
    marginBottom: 10,
  },
  content: {
    flex: 1,
  },
});

export default OrderSummary;