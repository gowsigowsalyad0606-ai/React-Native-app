import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import api from './src/services/api';

type RootStackParamList = {
  ManageOrders: undefined;
  OrderDetails: { orderId: string };
  AdminDashboard: undefined;
};

interface Order {
  _id: string;
  user: {
    name: string;
    email: string;
    phone: string;
  };
  restaurant: {
    name: string;
    address: string;
  };
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  totalAmount: number;
  status: 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'DELIVERED' | 'CANCELLED';
  deliveryAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
  paymentMethod: string;
  specialInstructions?: string;
  createdAt: string;
  estimatedDeliveryTime?: string;
}

interface ManageOrdersProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'ManageOrders'>;
}

const ManageOrders: React.FC<ManageOrdersProps> = ({ navigation }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string>('All');

  const statuses = ['All', 'PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'DELIVERED', 'CANCELLED'];

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const response = await api.getMyOrders();
      if (response.success) {
        const ordersArray = Array.isArray(response.data) ? response.data : (response.data.orders || []);
        setOrders(ordersArray);
      }
    } catch (error) {
      console.error('Failed to load orders:', error);
      Alert.alert('Error', 'Failed to load orders');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      await api.updateOrderStatus(orderId, newStatus);
      Alert.alert('Success', `Order status updated to ${newStatus}`);
      loadOrders();
    } catch (error) {
      Alert.alert('Error', 'Failed to update order status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return '#F39C12';
      case 'CONFIRMED': return '#3498DB';
      case 'PREPARING': return '#9B59B6';
      case 'READY': return '#2ECC71';
      case 'DELIVERED': return '#27AE60';
      case 'CANCELLED': return '#E74C3C';
      default: return '#95A5A6';
    }
  };

  const getNextStatus = (currentStatus: string) => {
    const statusFlow = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'DELIVERED'];
    const currentIndex = statusFlow.indexOf(currentStatus);
    if (currentIndex !== -1 && currentIndex < statusFlow.length - 1) {
      return statusFlow[currentIndex + 1];
    }
    return null;
  };

  const filteredOrders = selectedStatus === 'All'
    ? orders
    : orders.filter(order => order.status === selectedStatus);

  const renderOrder = ({ item }: { item: Order }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View>
          <Text style={styles.orderId}>Order #{item._id.slice(-8)}</Text>
          <Text style={styles.customerName}>{item.user.name}</Text>
          <Text style={styles.customerPhone}>{item.user.phone}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.orderInfo}>
        <Text style={styles.restaurantName}>{item.restaurant.name}</Text>
        <Text style={styles.itemsCount}>{item.items.length} items • ${item.totalAmount.toFixed(2)}</Text>
        <Text style={styles.deliveryAddress}>📍 {item.deliveryAddress.street}, {item.deliveryAddress.city}</Text>
        {item.specialInstructions && (
          <Text style={styles.specialInstructions}>📝 {item.specialInstructions}</Text>
        )}
      </View>

      <View style={styles.itemsList}>
        {item.items.slice(0, 2).map((menuItem, index) => (
          <Text key={index} style={styles.itemText}>
            {menuItem.quantity}x {menuItem.name}
          </Text>
        ))}
        {item.items.length > 2 && (
          <Text style={styles.moreItemsText}>+{item.items.length - 2} more items</Text>
        )}
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.actionButton, styles.detailsButton]}
          onPress={() => navigation.navigate('OrderDetails', { orderId: item._id })}
        >
          <Text style={styles.actionButtonText}>View Details</Text>
        </TouchableOpacity>

        {getNextStatus(item.status) && (
          <TouchableOpacity
            style={[styles.actionButton, styles.updateButton]}
            onPress={() => handleUpdateStatus(item._id, getNextStatus(item.status)!)}
          >
            <Text style={styles.actionButtonText}>
              Mark as {getNextStatus(item.status)}
            </Text>
          </TouchableOpacity>
        )}

        {item.status === 'PENDING' && (
          <TouchableOpacity
            style={[styles.actionButton, styles.cancelButton]}
            onPress={() => handleUpdateStatus(item._id, 'CANCELLED')}
          >
            <Text style={styles.actionButtonText}>Cancel</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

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
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Manage Orders</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <View style={styles.statusContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {statuses.map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.statusChip,
                selectedStatus === status && styles.activeStatusChip,
              ]}
              onPress={() => setSelectedStatus(status)}
            >
              <Text style={[
                styles.statusChipText,
                selectedStatus === status && styles.activeStatusChipText,
              ]}>
                {status}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredOrders}
        renderItem={renderOrder}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          loadOrders();
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {selectedStatus === 'All'
                ? 'No orders found'
                : `No ${selectedStatus.toLowerCase()} orders found`
              }
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666666',
    marginTop: 10,
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    fontSize: 16,
    color: '#FF7A00',
    fontWeight: '600',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
  },
  headerPlaceholder: {
    width: 40,
  },
  statusContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  statusChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    marginRight: 10,
  },
  activeStatusChip: {
    backgroundColor: '#FF7A00',
  },
  statusChipText: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '600',
  },
  activeStatusChipText: {
    color: '#FFFFFF',
  },
  listContainer: {
    padding: 20,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  customerName: {
    fontSize: 14,
    color: '#666666',
    marginTop: 2,
  },
  customerPhone: {
    fontSize: 12,
    color: '#999999',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  orderInfo: {
    marginBottom: 10,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 3,
  },
  itemsCount: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 3,
  },
  deliveryAddress: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 3,
  },
  specialInstructions: {
    fontSize: 12,
    color: '#FF7A00',
    fontStyle: 'italic',
  },
  itemsList: {
    marginBottom: 15,
  },
  itemText: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 2,
  },
  moreItemsText: {
    fontSize: 12,
    color: '#999999',
    fontStyle: 'italic',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginHorizontal: 2,
  },
  detailsButton: {
    backgroundColor: '#3498DB',
  },
  updateButton: {
    backgroundColor: '#2ECC71',
  },
  cancelButton: {
    backgroundColor: '#E74C3C',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 18,
    color: '#666666',
    textAlign: 'center',
  },
});

export default ManageOrders;
