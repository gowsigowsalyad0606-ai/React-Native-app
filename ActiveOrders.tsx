import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import api from './src/services/api';
import { useTheme } from './src/ThemeContext';

type RootStackParamList = {
    ActiveOrders: undefined;
    OrderTracking: { orderId: string };
};

interface ActiveOrdersProps {
    navigation: NativeStackNavigationProp<RootStackParamList, 'ActiveOrders'>;
}

interface Order {
    _id: string;
    status: string;
    total: number;
    createdAt: string;
    restaurantId?: {
        name: string;
    };
    items: Array<{
        name: string;
        quantity: number;
    }>;
}

const ActiveOrders: React.FC<ActiveOrdersProps> = ({ navigation }) => {
    const { theme } = useTheme();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadActiveOrders();
    }, []);

    const loadActiveOrders = async () => {
        try {
            setLoading(true);
            const response = await api.getMyOrders();
            if (response.success && response.data) {
                // Handle both flat array and paginated object structure
                const ordersArray = Array.isArray(response.data) ? response.data : (response.data.orders || []);

                // Filter only active orders (not delivered or cancelled)
                const activeStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery'];
                const activeOrders = ordersArray.filter((order: Order) =>
                    activeStatuses.includes(order.status)
                );
                setOrders(activeOrders);
            }
        } catch (error) {
            console.error('Error loading orders:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadActiveOrders();
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending': return '#FFC107';
            case 'confirmed': return '#2196F3';
            case 'preparing': return '#FF9800';
            case 'ready': return '#4CAF50';
            case 'out_for_delivery': return '#9C27B0';
            default: return '#757575';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'pending': return '⏳ Pending';
            case 'confirmed': return '✅ Confirmed';
            case 'preparing': return '👨‍🍳 Preparing';
            case 'ready': return '🍽️ Ready';
            case 'out_for_delivery': return '🚚 On the Way';
            default: return status;
        }
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const renderOrder = ({ item }: { item: Order }) => (
        <TouchableOpacity
            style={styles.orderCard}
            onPress={() => navigation.navigate('OrderTracking', { orderId: item._id })}
        >
            <View style={styles.orderHeader}>
                <Text style={styles.restaurantName}>
                    {item.restaurantId?.name || 'Restaurant'}
                </Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                    <Text style={styles.statusText}>{getStatusLabel(item.status)}</Text>
                </View>
            </View>

            <View style={styles.orderItems}>
                {item.items.slice(0, 2).map((orderItem, index) => (
                    <Text key={index} style={styles.itemText}>
                        {orderItem.quantity}x {orderItem.name || 'Item'}
                    </Text>
                ))}
                {item.items.length > 2 && (
                    <Text style={styles.moreItems}>+{item.items.length - 2} more items</Text>
                )}
            </View>

            <View style={styles.orderFooter}>
                <Text style={styles.orderTime}>Ordered at {formatTime(item.createdAt)}</Text>
                <Text style={styles.orderTotal}>₹{item.total?.toFixed(2)}</Text>
            </View>

            <View style={styles.trackButton}>
                <Text style={styles.trackButtonText}>Track Order →</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={[theme.colors.primary, theme.colors.primaryDark]}
                style={styles.header}
            >
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Text style={styles.backBtnText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Active Orders</Text>
                <View style={{ width: 60 }} />
            </LinearGradient>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                    <Text style={styles.loadingText}>Loading orders...</Text>
                </View>
            ) : orders.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyIcon}>📦</Text>
                    <Text style={styles.emptyTitle}>No Active Orders</Text>
                    <Text style={styles.emptySubtitle}>
                        Your active orders will appear here
                    </Text>
                    <TouchableOpacity
                        style={styles.orderNowBtn}
                        onPress={() => navigation.navigate('RestaurantList' as any)}
                    >
                        <Text style={styles.orderNowText}>Order Now</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={orders}
                    renderItem={renderOrder}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            colors={[theme.colors.primary]}
                        />
                    }
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 50,
        paddingBottom: 20,
        paddingHorizontal: 20,
    },
    backBtn: {
        padding: 8,
    },
    backBtnText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '600',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#FFF',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        color: '#666',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    emptyIcon: {
        fontSize: 60,
        marginBottom: 20,
    },
    emptyTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 10,
    },
    emptySubtitle: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
    },
    orderNowBtn: {
        marginTop: 30,
        backgroundColor: '#FF7A00',
        paddingVertical: 14,
        paddingHorizontal: 40,
        borderRadius: 25,
    },
    orderNowText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    listContent: {
        padding: 16,
    },
    orderCard: {
        backgroundColor: '#FFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    restaurantName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        flex: 1,
    },
    statusBadge: {
        paddingVertical: 4,
        paddingHorizontal: 12,
        borderRadius: 20,
    },
    statusText: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: 'bold',
    },
    orderItems: {
        marginBottom: 12,
    },
    itemText: {
        fontSize: 14,
        color: '#666',
        marginBottom: 4,
    },
    moreItems: {
        fontSize: 14,
        color: '#FF7A00',
        fontStyle: 'italic',
    },
    orderFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#EEE',
        paddingTop: 12,
    },
    orderTime: {
        fontSize: 13,
        color: '#999',
    },
    orderTotal: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    trackButton: {
        marginTop: 12,
        backgroundColor: '#FF7A00',
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    trackButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default ActiveOrders;
