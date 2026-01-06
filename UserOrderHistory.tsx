import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    Image,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import api from './src/services/api';
import { Colors } from './src/theme';

const UserOrderHistory = ({ navigation }: any) => {
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [orders, setOrders] = useState<any[]>([]);

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        try {
            setLoading(true);
            const response = await api.getMyOrders();
            if (response.success) {
                const ordersArray = Array.isArray(response.data) ? response.data : (response.data.orders || []);
                setOrders(ordersArray);
            }
        } catch (error) {
            console.error('Load user order history error:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'delivered': return '#2ECC71';
            case 'cancelled': return '#E74C3C';
            case 'out_for_delivery': return '#3498DB';
            default: return '#F1C40F';
        }
    };

    const renderOrderItem = ({ item }: { item: any }) => (
        <TouchableOpacity style={styles.orderCard} onPress={() => navigation.navigate('OrderTracking', { orderId: item._id })}>
            <View style={styles.cardHeader}>
                <View style={styles.restaurantInfo}>
                    <Text style={styles.restaurantName}>{item.restaurantId?.name || 'Restaurant'}</Text>
                    <Text style={styles.orderDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '15' }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status.toUpperCase()}</Text>
                </View>
            </View>

            <View style={styles.itemsContainer}>
                {item.items?.map((orderItem: any, index: number) => (
                    <Text key={index} style={styles.itemName}>
                        {orderItem.quantity} x {orderItem.name || 'Item'}
                    </Text>
                ))}
            </View>

            <View style={styles.cardFooter}>
                <Text style={styles.totalLabel}>Grand Total</Text>
                <Text style={styles.totalValue}>₹{item.totalAmount?.toFixed(2)}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <LinearGradient colors={[Colors.primary, '#FF4D00']} style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Text style={styles.backBtnText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>My Orders</Text>
            </LinearGradient>

            {loading && !refreshing ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={orders}
                    renderItem={renderOrderItem}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={styles.listContent}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadOrders(); }} />}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyEmoji}>🍔</Text>
                            <Text style={styles.emptyText}>You haven't ordered anything yet.</Text>
                            <TouchableOpacity style={styles.orderNowBtn} onPress={() => navigation.navigate('RestaurantList')}>
                                <Text style={styles.orderNowText}>Order Now</Text>
                            </TouchableOpacity>
                        </View>
                    }
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    header: {
        paddingTop: 50,
        paddingBottom: 25,
        paddingHorizontal: 20,
    },
    backBtn: {
        marginBottom: 8,
    },
    backBtnText: {
        color: '#FFF',
        fontSize: 14,
        opacity: 0.8,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFF',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: 16,
    },
    orderCard: {
        backgroundColor: '#FFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
        paddingBottom: 12,
        marginBottom: 12,
    },
    restaurantInfo: {
        flex: 1,
    },
    restaurantName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    orderDate: {
        fontSize: 12,
        color: '#999',
        marginTop: 2,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    statusText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    itemsContainer: {
        marginBottom: 12,
    },
    itemName: {
        fontSize: 14,
        color: '#666',
        marginBottom: 4,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        paddingTop: 12,
    },
    totalLabel: {
        fontSize: 14,
        color: '#888',
    },
    totalValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    emptyContainer: {
        padding: 50,
        alignItems: 'center',
        marginTop: 40,
    },
    emptyEmoji: {
        fontSize: 60,
        marginBottom: 16,
        opacity: 0.5,
    },
    emptyText: {
        fontSize: 16,
        color: '#888',
        textAlign: 'center',
        marginBottom: 24,
    },
    orderNowBtn: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 12,
    },
    orderNowText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 16,
    },
});

export default UserOrderHistory;
