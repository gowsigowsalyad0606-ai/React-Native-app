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
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import api from './src/services/api';
import { Colors } from './src/theme';

const { width } = Dimensions.get('window');

const DeliveryOrders = ({ navigation, route }: any) => {
    const initialTab = route.params?.tab || 'available';
    const [activeTab, setActiveTab] = useState(initialTab);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [orders, setOrders] = useState<any[]>([]);

    useEffect(() => {
        loadOrders();
    }, [activeTab]);

    const loadOrders = async () => {
        try {
            setLoading(true);
            const response = activeTab === 'available'
                ? await api.getAvailableOrders()
                : await api.getMyDeliveryTasks();

            if (response.success) {
                setOrders(response.data);
            }
        } catch (error) {
            console.error('Load orders error:', error);
            Alert.alert('Error', 'Failed to load orders');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleAcceptOrder = (orderId: string) => {
        Alert.alert('Accept Order', 'Do you want to accept this delivery task?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Accept',
                onPress: async () => {
                    try {
                        const response = await api.acceptDeliveryOrder(orderId);
                        if (response.success) {
                            Alert.alert('Success', 'Order accepted! Go to My Tasks to manage it.');
                            loadOrders();
                        }
                    } catch (error: any) {
                        Alert.alert('Error', error.message || 'Failed to accept order');
                    }
                },
            },
        ]);
    };

    const handleUpdateStatus = (orderId: string, currentStatus: string) => {
        let confirmMsg = '';
        let apiCall: () => Promise<any>;

        if (currentStatus === 'ready' || currentStatus === 'preparing' || currentStatus === 'confirmed') {
            confirmMsg = 'Have you picked up the order from the restaurant?';
            apiCall = () => api.pickupOrder(orderId);
        } else if (currentStatus === 'out_for_delivery') {
            confirmMsg = 'Has the order been delivered to the customer?';
            apiCall = () => api.deliverOrder(orderId);
        } else {
            return;
        }

        Alert.alert('Update Status', confirmMsg, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Yes',
                onPress: async () => {
                    try {
                        const response = await apiCall();
                        if (response.success) {
                            loadOrders();
                        }
                    } catch (error: any) {
                        Alert.alert('Error', error.message || 'Failed to update status');
                    }
                },
            },
        ]);
    };

    const renderOrderItem = ({ item }: { item: any }) => (
        <View style={styles.orderCard}>
            <View style={styles.cardHeader}>
                <View>
                    <Text style={styles.orderId}>#{item._id.slice(-6).toUpperCase()}</Text>
                    <Text style={styles.orderDate}>{new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status.toUpperCase()}</Text>
                </View>
            </View>

            <View style={styles.addressSection}>
                <View style={styles.addressRow}>
                    <Text style={styles.addressIcon}>🏭</Text>
                    <View style={styles.addressInfo}>
                        <Text style={styles.addressLabel}>PICKUP FROM</Text>
                        <Text style={styles.restaurantName}>{item.restaurantId?.name || 'Restaurant'}</Text>
                        <Text style={styles.addressText}>{item.restaurantId?.address?.street || 'Unknown'}</Text>
                    </View>
                </View>

                <View style={styles.connector} />

                <View style={styles.addressRow}>
                    <Text style={styles.addressIcon}>📍</Text>
                    <View style={styles.addressInfo}>
                        <Text style={styles.addressLabel}>DELIVER TO</Text>
                        <Text style={styles.customerName}>{item.userId?.name || 'Customer'}</Text>
                        <Text style={styles.addressText}>{item.deliveryAddress?.street || 'Unknown'}</Text>
                    </View>
                </View>
            </View>

            <View style={styles.cardFooter}>
                <Text style={styles.earningsText}>Earning: ₹40.00</Text>
                {activeTab === 'available' ? (
                    <TouchableOpacity style={styles.acceptBtn} onPress={() => handleAcceptOrder(item._id)}>
                        <Text style={styles.acceptBtnText}>ACCEPT TRIP</Text>
                    </TouchableOpacity>
                ) : (
                    item.status !== 'delivered' && (
                        <TouchableOpacity
                            style={[styles.actionBtn, { backgroundColor: getActionColor(item.status) }]}
                            onPress={() => handleUpdateStatus(item._id, item.status)}
                        >
                            <Text style={styles.actionBtnText}>{getActionLabel(item.status)}</Text>
                        </TouchableOpacity>
                    )
                )}
            </View>
        </View>
    );

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'ready': return '#2ECC71';
            case 'out_for_delivery': return '#3498DB';
            case 'delivered': return Colors.primary;
            default: return '#F1C40F';
        }
    };

    const getActionLabel = (status: string) => {
        if (status === 'out_for_delivery') return 'MARK DELIVERED';
        return 'MARK PICKED UP';
    };

    const getActionColor = (status: string) => {
        if (status === 'out_for_delivery') return Colors.primary;
        return '#3498DB';
    };

    return (
        <View style={styles.container}>
            <LinearGradient colors={[Colors.primary, '#FF4D00']} style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Text style={styles.backBtnText}>← Dashboard</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Delivery Tasks</Text>
            </LinearGradient>

            <View style={styles.tabContainer}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'available' && styles.activeTab]}
                    onPress={() => setActiveTab('available')}
                >
                    <Text style={[styles.tabText, activeTab === 'available' && styles.activeTabText]}>AVAILABLE</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'tasks' && styles.activeTab]}
                    onPress={() => setActiveTab('tasks')}
                >
                    <Text style={[styles.tabText, activeTab === 'tasks' && styles.activeTabText]}>MY TASKS</Text>
                </TouchableOpacity>
            </View>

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
                            <Text style={styles.emptyEmoji}>🛵</Text>
                            <Text style={styles.emptyText}>No {activeTab} orders at the moment.</Text>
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
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFF',
    },
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#FFF',
        elevation: 2,
    },
    tab: {
        flex: 1,
        paddingVertical: 15,
        alignItems: 'center',
        borderBottomWidth: 3,
        borderBottomColor: 'transparent',
    },
    activeTab: {
        borderBottomColor: Colors.primary,
    },
    tabText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#888',
    },
    activeTabText: {
        color: Colors.primary,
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
        borderRadius: 20,
        padding: 15,
        marginBottom: 15,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    orderId: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    orderDate: {
        fontSize: 12,
        color: '#888',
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
    addressSection: {
        backgroundColor: '#F9F9F9',
        padding: 15,
        borderRadius: 15,
        marginBottom: 15,
    },
    addressRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    addressIcon: {
        fontSize: 20,
        marginRight: 10,
        marginTop: 5,
    },
    addressInfo: {
        flex: 1,
    },
    addressLabel: {
        fontSize: 10,
        color: '#888',
        fontWeight: 'bold',
    },
    restaurantName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    customerName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    addressText: {
        fontSize: 14,
        color: '#666',
        marginTop: 2,
    },
    connector: {
        width: 1,
        height: 20,
        backgroundColor: '#DDD',
        marginLeft: 10,
        marginVertical: 5,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#EEE',
        paddingTop: 15,
    },
    earningsText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2ECC71',
    },
    acceptBtn: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 15,
        paddingVertical: 10,
        borderRadius: 10,
    },
    acceptBtnText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 12,
    },
    actionBtn: {
        paddingHorizontal: 15,
        paddingVertical: 10,
        borderRadius: 10,
    },
    actionBtnText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 12,
    },
    emptyContainer: {
        padding: 50,
        alignItems: 'center',
    },
    emptyEmoji: {
        fontSize: 50,
        marginBottom: 10,
        opacity: 0.3,
    },
    emptyText: {
        fontSize: 16,
        color: '#BBB',
        textAlign: 'center',
    },
});

export default DeliveryOrders;
