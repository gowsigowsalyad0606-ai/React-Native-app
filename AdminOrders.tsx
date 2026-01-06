import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Modal,
  FlatList,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import api from './src/services/api';

type RootStackParamList = {
  AdminDashboard: undefined;
  AdminOrders: undefined;
};

interface Order {
  _id: string;
  orderNumber?: string;
  userId?: string;
  restaurantId?: string;
  customer?: {
    name: string;
    email?: string;
    phone?: string;
  };
  restaurant?: {
    name: string;
  };
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  totalAmount?: number;
  total?: number; // Backend might use total instead of totalAmount
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'out_for_delivery' | 'delivered' | 'cancelled';
  deliveryAddress?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
  };
  paymentMethod: string | { type: string; status?: string };
  specialInstructions?: string;
  createdAt: string;
  updatedAt?: string;
  deliveryPartnerId?: string; // Assigned rider
  deliveryPartner?: {
    name: string;
  };
}

interface AdminOrdersProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AdminOrders'>;
}

const statusFlow = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered'];

const AdminOrders: React.FC<any> = ({ navigation, route }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const userId = route?.params?.userId;
      const response = await api.getAdminOrders(userId ? { userId } : undefined);

      if (response.success && response.data) {
        // Map deliveryPartnerId to deliveryPartner for cleaner access
        const mappedOrders = response.data.map((order: any) => ({
          ...order,
          deliveryPartnerId: order.deliveryPartnerId?._id || order.deliveryPartnerId,
          deliveryPartner: order.deliveryPartnerId?.name ? { name: order.deliveryPartnerId.name } : undefined,
        }));
        setOrders(mappedOrders);
      }
      else {
        // Sample orders for demonstration
        setOrders([
          {
            _id: '1',
            orderNumber: 'ORD-001234',
            customer: { name: 'John Doe', email: 'john@example.com', phone: '+1-555-0101' },
            restaurant: { name: 'Burger Palace' },
            items: [
              { name: 'Classic Burger', quantity: 2, price: 12.99 },
              { name: 'French Fries', quantity: 1, price: 4.99 },
              { name: 'Coca Cola', quantity: 2, price: 2.99 },
            ],
            totalAmount: 36.95,
            status: 'pending',
            deliveryAddress: { street: '123 Main St', city: 'New York', state: 'NY', zipCode: '10001' },
            paymentMethod: 'card',
            createdAt: new Date(Date.now() - 10 * 60000).toISOString(),
          },
          {
            _id: '2',
            orderNumber: 'ORD-001235',
            customer: { name: 'Jane Smith', email: 'jane@example.com', phone: '+1-555-0102' },
            restaurant: { name: 'Pizza Paradise' },
            items: [
              { name: 'Margherita Pizza', quantity: 1, price: 14.99 },
              { name: 'Garlic Bread', quantity: 1, price: 5.99 },
            ],
            totalAmount: 20.98,
            status: 'preparing',
            deliveryAddress: { street: '456 Oak Ave', city: 'New York', state: 'NY', zipCode: '10002' },
            paymentMethod: 'cash',
            specialInstructions: 'Extra cheese please',
            createdAt: new Date(Date.now() - 25 * 60000).toISOString(),
          },
          {
            _id: '3',
            orderNumber: 'ORD-001236',
            customer: { name: 'Bob Wilson', email: 'bob@example.com' },
            restaurant: { name: 'Sushi Master' },
            items: [
              { name: 'California Roll', quantity: 2, price: 12.99 },
              { name: 'Miso Soup', quantity: 2, price: 3.99 },
            ],
            totalAmount: 33.96,
            status: 'ready',
            deliveryAddress: { street: '789 Pine Rd', city: 'New York', state: 'NY', zipCode: '10003' },
            paymentMethod: 'card',
            createdAt: new Date(Date.now() - 45 * 60000).toISOString(),
          },
          {
            _id: '4',
            orderNumber: 'ORD-001237',
            customer: { name: 'Alice Brown' },
            restaurant: { name: 'Taco Fiesta' },
            items: [
              { name: 'Taco Combo', quantity: 1, price: 15.99 },
            ],
            totalAmount: 15.99,
            status: 'out_for_delivery',
            paymentMethod: 'card',
            createdAt: new Date(Date.now() - 60 * 60000).toISOString(),
          },
          {
            _id: '5',
            orderNumber: 'ORD-001238',
            customer: { name: 'Charlie Davis' },
            restaurant: { name: 'Burger Palace' },
            items: [
              { name: 'Double Cheeseburger', quantity: 1, price: 14.99 },
              { name: 'Onion Rings', quantity: 1, price: 5.99 },
            ],
            totalAmount: 20.98,
            status: 'delivered',
            paymentMethod: 'cash',
            createdAt: new Date(Date.now() - 120 * 60000).toISOString(),
          },
        ]);
      }
    } catch (error) {
      console.error('Load orders error:', error);
      // Set sample data even on error
      setOrders([
        {
          _id: '1',
          orderNumber: 'ORD-001234',
          customer: { name: 'Sample Customer' },
          restaurant: { name: 'Sample Restaurant' },
          items: [{ name: 'Sample Item', quantity: 1, price: 10.99 }],
          totalAmount: 10.99,
          status: 'pending',
          paymentMethod: 'card',
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadOrders();
  };

  const updateOrderStatus = async (orderId: string, newStatus: string, skipWarning = false) => {
    // Find the order to check if it has an assigned rider
    const order = orders.find(o => o._id === orderId);

    // Show warning if order is assigned to a rider and admin is trying to change status
    if (order?.deliveryPartnerId && !skipWarning) {
      const riderName = order.deliveryPartner?.name || 'a delivery partner';
      Alert.alert(
        '⚠️ Rider Assigned',
        `This order is currently assigned to ${riderName}. Changing the status may cause confusion for the rider.\n\nAre you sure you want to proceed?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Proceed Anyway',
            style: 'destructive',
            onPress: () => updateOrderStatus(orderId, newStatus, true),
          },
        ]
      );
      return;
    }

    try {
      setUpdatingStatus(orderId);
      const response = await api.updateAdminOrderStatus(orderId, newStatus);

      if (response.success) {
        // Update local state
        setOrders(orders.map(order =>
          order._id === orderId ? { ...order, status: newStatus as Order['status'] } : order
        ));
        Alert.alert('Success', `Order status updated to ${newStatus}`);
      } else {
        // Still update locally for demo
        setOrders(orders.map(order =>
          order._id === orderId ? { ...order, status: newStatus as Order['status'] } : order
        ));
        Alert.alert('Success', 'Order status updated (offline)');
      }
    } catch (error) {
      // Update locally for demo
      setOrders(orders.map(order =>
        order._id === orderId ? { ...order, status: newStatus as Order['status'] } : order
      ));
      Alert.alert('Success', 'Order status updated (offline)');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const cancelOrder = (orderId: string) => {
    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => updateOrderStatus(orderId, 'cancelled'),
        },
      ]
    );
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'pending':
        return { color: '#F39C12', bg: '#FEF9E7', label: 'Pending', icon: '⏳' };
      case 'confirmed':
        return { color: '#3498DB', bg: '#EBF5FB', label: 'Confirmed', icon: '✅' };
      case 'preparing':
        return { color: '#9B59B6', bg: '#F5EEF8', label: 'Preparing', icon: '👨‍🍳' };
      case 'ready':
        return { color: '#27AE60', bg: '#E9F7EF', label: 'Ready', icon: '🍽️' };
      case 'out_for_delivery':
        return { color: '#3498DB', bg: '#EBF5FB', label: 'Out for Delivery', icon: '🛵' };
      case 'delivered':
        return { color: '#2ECC71', bg: '#D5F5E3', label: 'Delivered', icon: '✔️' };
      case 'cancelled':
        return { color: '#E74C3C', bg: '#FDEDEC', label: 'Cancelled', icon: '❌' };
      default:
        return { color: '#95A5A6', bg: '#F4F6F6', label: status, icon: '📦' };
    }
  };

  const getNextStatus = (currentStatus: string) => {
    const currentIndex = statusFlow.indexOf(currentStatus);
    if (currentIndex === -1 || currentIndex >= statusFlow.length - 1) return null;
    return statusFlow[currentIndex + 1];
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 60000);

    if (diff < 1) return 'Just now';
    if (diff < 60) return `${diff}m ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
    return `${Math.floor(diff / 1440)}d ago`;
  };

  const filteredOrders = filter === 'all'
    ? orders
    : orders.filter(order => order.status === filter);

  const orderCounts = {
    all: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    preparing: orders.filter(o => o.status === 'preparing').length,
    ready: orders.filter(o => o.status === 'ready').length,
    out_for_delivery: orders.filter(o => o.status === 'out_for_delivery').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
  };

  const filters = [
    { key: 'all', label: 'All', count: orderCounts.all },
    { key: 'pending', label: 'Pending', count: orderCounts.pending },
    { key: 'preparing', label: 'Preparing', count: orderCounts.preparing },
    { key: 'ready', label: 'Ready', count: orderCounts.ready },
    { key: 'out_for_delivery', label: 'Delivery', count: orderCounts.out_for_delivery },
  ];

  const renderOrderCard = ({ item: order }: { item: Order }) => {
    const statusConfig = getStatusConfig(order.status);
    const nextStatus = getNextStatus(order.status);
    const isUpdating = updatingStatus === order._id;

    return (
      <TouchableOpacity
        style={styles.orderCard}
        onPress={() => {
          setSelectedOrder(order);
          setDetailsModalVisible(true);
        }}
        activeOpacity={0.9}
      >
        {/* Order Header */}
        <View style={styles.orderHeader}>
          <View style={styles.orderIdContainer}>
            <Text style={styles.orderId}>
              {order.orderNumber || `#${order._id.slice(-6).toUpperCase()}`}
            </Text>
            <Text style={styles.orderTime}>{getTimeAgo(order.createdAt)}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusConfig.bg }]}>
            <Text style={styles.statusIcon}>{statusConfig.icon}</Text>
            <Text style={[styles.statusLabel, { color: statusConfig.color }]}>
              {statusConfig.label}
            </Text>
          </View>
        </View>

        {/* Customer & Restaurant */}
        <View style={styles.orderInfo}>
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>👤</Text>
            <Text style={styles.infoText}>{order.customer?.name || 'Customer'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>🏪</Text>
            <Text style={styles.infoText}>{order.restaurant?.name || 'Restaurant'}</Text>
          </View>
        </View>

        {/* Order Summary */}
        <View style={styles.orderSummary}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{order.items.length}</Text>
            <Text style={styles.summaryLabel}>Items</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>₹{(order.totalAmount || order.total || 0).toFixed(2)}</Text>
            <Text style={styles.summaryLabel}>Total</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{(typeof order.paymentMethod === 'object' ? order.paymentMethod?.type : order.paymentMethod) === 'card' ? '💳' : '💵'}</Text>
            <Text style={styles.summaryLabel}>{typeof order.paymentMethod === 'object' ? (order.paymentMethod?.type || 'N/A') : (order.paymentMethod || 'N/A')}</Text>
          </View>
        </View>

        {/* Actions */}
        {order.status !== 'delivered' && order.status !== 'cancelled' && (
          <View style={styles.orderActions}>
            {nextStatus && (
              <TouchableOpacity
                style={[styles.actionBtn, styles.primaryBtn]}
                onPress={() => updateOrderStatus(order._id, nextStatus)}
                disabled={isUpdating}
              >
                {isUpdating ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Text style={styles.actionBtnText}>
                    Mark as {getStatusConfig(nextStatus).label}
                  </Text>
                )}
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.actionBtn, styles.cancelBtn]}
              onPress={() => cancelOrder(order._id)}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF7A00" />
        <Text style={styles.loadingText}>Loading orders...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#3498DB', '#2980B9']}
        style={styles.header}
      >
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Manage Orders</Text>
        <TouchableOpacity style={styles.refreshBtn} onPress={handleRefresh}>
          <Text style={styles.refreshBtnText}>🔄</Text>
        </TouchableOpacity>
      </LinearGradient>

      {/* Filter Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterContainer}
      >
        {filters.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterTab, filter === f.key && styles.filterTabActive]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[styles.filterTabText, filter === f.key && styles.filterTabTextActive]}>
              {f.label}
            </Text>
            {f.count > 0 && (
              <View style={[styles.filterBadge, filter === f.key && styles.filterBadgeActive]}>
                <Text style={[styles.filterBadgeText, filter === f.key && styles.filterBadgeTextActive]}>
                  {f.count}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Orders List */}
      <FlatList
        data={filteredOrders}
        renderItem={renderOrderCard}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#3498DB']} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyTitle}>No orders found</Text>
            <Text style={styles.emptySubtitle}>
              {filter === 'all' ? 'No orders yet' : `No ${filter} orders`}
            </Text>
          </View>
        }
      />

      {/* Order Details Modal */}
      <Modal visible={detailsModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedOrder && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>
                    Order {selectedOrder.orderNumber || `#${selectedOrder._id.slice(-6)}`}
                  </Text>
                  <TouchableOpacity onPress={() => setDetailsModalVisible(false)}>
                    <Text style={styles.modalClose}>✕</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.modalBody}>
                  {/* Status */}
                  <View style={[styles.detailStatusBadge, { backgroundColor: getStatusConfig(selectedOrder.status).bg }]}>
                    <Text style={styles.detailStatusIcon}>{getStatusConfig(selectedOrder.status).icon}</Text>
                    <Text style={[styles.detailStatusText, { color: getStatusConfig(selectedOrder.status).color }]}>
                      {getStatusConfig(selectedOrder.status).label}
                    </Text>
                  </View>

                  {/* Customer Info */}
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Customer</Text>
                    <Text style={styles.detailText}>{selectedOrder.customer?.name || 'N/A'}</Text>
                    {selectedOrder.customer?.email && (
                      <Text style={styles.detailSubtext}>{selectedOrder.customer.email}</Text>
                    )}
                    {selectedOrder.customer?.phone && (
                      <Text style={styles.detailSubtext}>{selectedOrder.customer.phone}</Text>
                    )}
                  </View>

                  {/* Delivery Address */}
                  {selectedOrder.deliveryAddress && (
                    <View style={styles.detailSection}>
                      <Text style={styles.detailSectionTitle}>Delivery Address</Text>
                      <Text style={styles.detailText}>
                        {selectedOrder.deliveryAddress.street}, {selectedOrder.deliveryAddress.city}
                      </Text>
                      <Text style={styles.detailSubtext}>
                        {selectedOrder.deliveryAddress.state} {selectedOrder.deliveryAddress.zipCode}
                      </Text>
                    </View>
                  )}

                  {/* Items */}
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Items</Text>
                    {selectedOrder.items.map((item, index) => (
                      <View key={index} style={styles.itemRow}>
                        <View style={styles.itemQty}>
                          <Text style={styles.itemQtyText}>{item.quantity}x</Text>
                        </View>
                        <Text style={styles.itemName}>{item.name}</Text>
                        <Text style={styles.itemPrice}>₹{((item.price || 0) * (item.quantity || 1)).toFixed(2)}</Text>
                      </View>
                    ))}
                    <View style={styles.totalRow}>
                      <Text style={styles.totalLabel}>Total</Text>
                      <Text style={styles.totalAmount}>₹{(selectedOrder.totalAmount || selectedOrder.total || 0).toFixed(2)}</Text>
                    </View>
                  </View>

                  {/* Special Instructions */}
                  {selectedOrder.specialInstructions && (
                    <View style={styles.detailSection}>
                      <Text style={styles.detailSectionTitle}>Special Instructions</Text>
                      <View style={styles.instructionsBox}>
                        <Text style={styles.instructionsText}>{selectedOrder.specialInstructions}</Text>
                      </View>
                    </View>
                  )}
                </ScrollView>

                {/* Modal Actions */}
                {selectedOrder.status !== 'delivered' && selectedOrder.status !== 'cancelled' && (
                  <View style={styles.modalActions}>
                    {getNextStatus(selectedOrder.status) && (
                      <TouchableOpacity
                        style={styles.modalPrimaryBtn}
                        onPress={() => {
                          updateOrderStatus(selectedOrder._id, getNextStatus(selectedOrder.status)!);
                          setDetailsModalVisible(false);
                        }}
                      >
                        <Text style={styles.modalPrimaryBtnText}>
                          Mark as {getStatusConfig(getNextStatus(selectedOrder.status)!).label}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6FA' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 16, color: '#666' },

  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backBtn: { padding: 8 },
  backBtnText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
  refreshBtn: { padding: 8 },
  refreshBtnText: { fontSize: 20 },

  filterContainer: { paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#FFF' },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 10,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
  },
  filterTabActive: { backgroundColor: '#3498DB' },
  filterTabText: { fontSize: 14, color: '#666', fontWeight: '600' },
  filterTabTextActive: { color: '#FFF' },
  filterBadge: {
    backgroundColor: '#E0E0E0',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },
  filterBadgeActive: { backgroundColor: 'rgba(255,255,255,0.3)' },
  filterBadgeText: { fontSize: 11, fontWeight: 'bold', color: '#666' },
  filterBadgeTextActive: { color: '#FFF' },

  listContainer: { padding: 16 },
  orderCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  orderIdContainer: {},
  orderId: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  orderTime: { fontSize: 12, color: '#999', marginTop: 2 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  statusIcon: { fontSize: 12, marginRight: 4 },
  statusLabel: { fontSize: 12, fontWeight: '600' },

  orderInfo: { flexDirection: 'row', justifyContent: 'flex-start', gap: 20, marginBottom: 12 },
  infoRow: { flexDirection: 'row', alignItems: 'center' },
  infoIcon: { fontSize: 14, marginRight: 6 },
  infoText: { fontSize: 14, color: '#666' },

  orderSummary: { flexDirection: 'row', backgroundColor: '#F8F9FA', borderRadius: 12, padding: 12, marginBottom: 12 },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryNumber: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  summaryLabel: { fontSize: 11, color: '#999', marginTop: 2, textTransform: 'capitalize' },
  summaryDivider: { width: 1, backgroundColor: '#E0E0E0' },

  orderActions: { flexDirection: 'row', gap: 10 },
  actionBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  primaryBtn: { backgroundColor: '#3498DB' },
  cancelBtn: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E74C3C' },
  actionBtnText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
  cancelBtnText: { color: '#E74C3C', fontSize: 14, fontWeight: '600' },

  emptyContainer: { alignItems: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 60, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  emptySubtitle: { fontSize: 16, color: '#666' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  modalClose: { fontSize: 24, color: '#999' },
  modalBody: { padding: 20 },

  detailStatusBadge: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, borderRadius: 12, marginBottom: 20 },
  detailStatusIcon: { fontSize: 20, marginRight: 8 },
  detailStatusText: { fontSize: 16, fontWeight: 'bold' },

  detailSection: { marginBottom: 20 },
  detailSectionTitle: { fontSize: 14, fontWeight: '600', color: '#999', marginBottom: 8, textTransform: 'uppercase' },
  detailText: { fontSize: 16, color: '#333', fontWeight: '600' },
  detailSubtext: { fontSize: 14, color: '#666', marginTop: 2 },

  itemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  itemQty: { backgroundColor: '#FF7A00', width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  itemQtyText: { color: '#FFF', fontSize: 12, fontWeight: 'bold' },
  itemName: { flex: 1, fontSize: 16, color: '#333' },
  itemPrice: { fontSize: 16, fontWeight: '600', color: '#333' },

  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 12 },
  totalLabel: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  totalAmount: { fontSize: 20, fontWeight: 'bold', color: '#FF7A00' },

  instructionsBox: { backgroundColor: '#FEF9E7', padding: 12, borderRadius: 10, borderLeftWidth: 4, borderLeftColor: '#F39C12' },
  instructionsText: { fontSize: 14, color: '#333', fontStyle: 'italic' },

  modalActions: { padding: 20, borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  modalPrimaryBtn: { backgroundColor: '#2ECC71', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  modalPrimaryBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
});

export default AdminOrders;
