import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    Alert,
    Dimensions,
    ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import api from './src/services/api';

const { width } = Dimensions.get('window');

const ORDER_STATUSES = [
    { id: 'all', label: 'All' },
    { id: 'pending', label: 'New' },
    { id: 'preparing', label: 'Preparing' },
    { id: 'ready', label: 'Ready' },
    { id: 'out_for_delivery', label: 'Sent' },
];

const RestaurantOrders = ({ navigation }: any) => {
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [orders, setOrders] = useState<any[]>([]);
    const [filter, setFilter] = useState('pending');

    useEffect(() => {
        loadOrders();
    }, [filter]);

    const loadOrders = async () => {
        try {
            setLoading(true);
            const params = filter === 'all' ? {} : { status: filter };
            const response = await api.getPartnerOrders(params);
            if (response.success) {
                setOrders(response.data);
            }
        } catch (error) {
            console.error('Load orders error:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleStatusUpdate = async (orderId: string, currentStatus: string) => {
        let nextStatus = '';
        let confirmMsg = '';

        switch (currentStatus) {
            case 'pending':
                nextStatus = 'confirmed';
                confirmMsg = 'Confirm this order?';
                break;
            case 'confirmed':
                nextStatus = 'preparing';
                confirmMsg = 'Start preparing this order?';
                break;
            case 'preparing':
                nextStatus = 'ready';
                confirmMsg = 'Mark as ready for pickup?';
                break;
            case 'ready':
                nextStatus = 'out_for_delivery';
                confirmMsg = 'Order handed over to delivery partner?';
                break;
            default:
                return;
        }

        Alert.alert('Update Status', confirmMsg, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Proceed',
                onPress: async () => {
                    try {
                        const response = await api.updatePartnerOrderStatus(orderId, nextStatus);
                        if (response.success) {
                            loadOrders(); // Reload to reflect changes
                        }
                    } catch (error) {
                        Alert.alert('Error', 'Failed to update order status');
                    }
                },
            },
        ]);
    };

    const renderOrderItem = ({ item }: { item: any }) => (
        <View style={styles.orderCard}>
            <View style={styles.orderHeader}>
                <View>
                    <Text style={styles.orderId}>Order #{item._id.slice(-6).toUpperCase()}</Text>
                    <Text style={styles.orderTime}>{new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status.toUpperCase()}</Text>
                </View>
            </View>

            <View style={styles.itemsList}>
                {item.items.map((food: any, idx: number) => (
                    <Text key={idx} style={styles.foodItem}>
                        {food.quantity}x {food.name}
                    </Text>
                ))}
            </View>

            <View style={styles.orderFooter}>
                <Text style={styles.totalAmount}>Total: ₹{item.total}</Text>
                {item.status !== 'delivered' && item.status !== 'cancelled' && (
                    <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => handleStatusUpdate(item._id, item.status)}
                    >
                        <Text style={styles.actionBtnText}>{getNextActionLabel(item.status)}</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending': return '#F39C12';
            case 'preparing': return '#3498DB';
            case 'ready': return '#2ECC71';
            case 'out_for_delivery': return '#9B59B6';
            default: return '#95A5A6';
        }
    };

    const getNextActionLabel = (status: string) => {
        switch (status) {
            case 'pending': return 'Confirm Order';
            case 'confirmed': return 'Start Preparing';
            case 'preparing': return 'Mark as Ready';
            case 'ready': return 'Dispatch Order';
            default: return 'Update';
        }
    };

    return (
        <View style={styles.container}>
            <LinearGradient colors={['#FF7A00', '#FF4D00']} style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Text style={styles.backBtnText}>← Dashboard</Text>
                </TouchableOpacity>
                <View style={styles.headerTitleRow}>
                    <Text style={styles.headerTitle}>Active Orders</Text>
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>{orders.length}</Text>
                    </View>
                </View>
            </LinearGradient>

            <View style={styles.filterContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
                    {ORDER_STATUSES.map(s => (
                        <TouchableOpacity
                            key={s.id}
                            style={[styles.filterBtn, filter === s.id && styles.filterBtnActive]}
                            onPress={() => setFilter(s.id)}
                        >
                            <Text style={[styles.filterText, filter === s.id && styles.filterTextActive]}>{s.label}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {loading && !refreshing ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#FF7A00" />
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
                            <Text style={styles.emptyText}>No orders found.</Text>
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
        paddingBottom: 20,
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
    headerTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFF',
    },
    badge: {
        backgroundColor: '#FFF',
        borderRadius: 12,
        paddingHorizontal: 8,
        paddingVertical: 2,
        marginLeft: 10,
    },
    badgeText: {
        color: '#FF7A00',
        fontSize: 14,
        fontWeight: 'bold',
    },
    filterContainer: {
        backgroundColor: '#FFF',
        paddingVertical: 10,
        elevation: 2,
    },
    filterScroll: {
        paddingHorizontal: 15,
    },
    filterBtn: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 10,
        borderWidth: 1,
        borderColor: '#EEE',
    },
    filterBtnActive: {
        backgroundColor: '#FF7A00',
        borderColor: '#FF7A00',
    },
    filterText: {
        fontSize: 14,
        color: '#666',
    },
    filterTextActive: {
        color: '#FFF',
        fontWeight: '600',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: 15,
    },
    orderCard: {
        backgroundColor: '#FFF',
        borderRadius: 15,
        padding: 15,
        marginBottom: 15,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        borderBottomWidth: 1,
        borderBottomColor: '#EEE',
        paddingBottom: 10,
        marginBottom: 10,
    },
    orderId: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    orderTime: {
        fontSize: 12,
        color: '#888',
        marginTop: 2,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    statusText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    itemsList: {
        marginBottom: 15,
    },
    foodItem: {
        fontSize: 14,
        color: '#555',
        marginBottom: 4,
    },
    orderFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: '#EEE',
    },
    totalAmount: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    actionBtn: {
        backgroundColor: '#2ECC71',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 8,
    },
    actionBtnText: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: 'bold',
    },
    emptyContainer: {
        padding: 80,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 16,
        color: '#BBB',
    },
});

export default RestaurantOrders;
