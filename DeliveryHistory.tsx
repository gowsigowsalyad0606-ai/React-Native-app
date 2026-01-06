import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import api from './src/services/api';
import { Colors, Spacing, BorderRadius } from './src/theme';

const { width } = Dimensions.get('window');

const DeliveryHistory = ({ navigation }: any) => {
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [history, setHistory] = useState<any[]>([]);

    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = async () => {
        try {
            setLoading(true);
            const response = await api.getDeliveryHistory();
            if (response.success) {
                setHistory(response.data);
            }
        } catch (error) {
            console.error('Load delivery history error:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const renderHistoryItem = ({ item }: { item: any }) => (
        <View style={styles.historyCard}>
            <View style={styles.cardHeader}>
                <Text style={styles.orderId}>#{item._id.slice(-6).toUpperCase()}</Text>
                <Text style={styles.deliveryTime}>
                    {new Date(item.actualDeliveryTime).toLocaleDateString()} {new Date(item.actualDeliveryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
            </View>

            <View style={styles.tripDetails}>
                <View style={styles.detailRow}>
                    <Text style={styles.detailIcon}>🏭</Text>
                    <Text style={styles.detailText} numberOfLines={1}>{item.restaurantId?.name || 'Restaurant'}</Text>
                </View>
                <View style={styles.detailRow}>
                    <Text style={styles.detailIcon}>👤</Text>
                    <Text style={styles.detailText} numberOfLines={1}>{item.userId?.name || 'Customer'}</Text>
                </View>
            </View>

            <View style={styles.cardFooter}>
                <View style={styles.statusBadge}>
                    <Text style={styles.statusText}>COMPLETED</Text>
                </View>
                <Text style={styles.earningsText}>+₹40.00</Text>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <LinearGradient colors={[Colors.primary, '#FF4D00']} style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Text style={styles.backBtnText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Trip History</Text>
                <Text style={styles.headerSub}>View your completed deliveries</Text>
            </LinearGradient>

            <View style={styles.summaryCard}>
                <View style={styles.summaryItem}>
                    <Text style={styles.summaryValue}>{history.length}</Text>
                    <Text style={styles.summaryLabel}>Total Trips</Text>
                </View>
                <View style={[styles.summaryDivider, { backgroundColor: '#EEE' }]} />
                <View style={styles.summaryItem}>
                    <Text style={[styles.summaryValue, { color: '#2ECC71' }]}>₹{(history.length * 40).toFixed(0)}</Text>
                    <Text style={styles.summaryLabel}>Total Earnings</Text>
                </View>
            </View>

            {loading && !refreshing ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={history}
                    renderItem={renderHistoryItem}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={styles.listContent}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadHistory(); }} />}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyEmoji}>📜</Text>
                            <Text style={styles.emptyText}>You haven't completed any trips yet.</Text>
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
        paddingBottom: 30,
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
    headerSub: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.7)',
        marginTop: 4,
    },
    summaryCard: {
        flexDirection: 'row',
        backgroundColor: '#FFF',
        marginHorizontal: 20,
        marginTop: -25,
        borderRadius: 20,
        padding: 20,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    summaryItem: {
        flex: 1,
        alignItems: 'center',
    },
    summaryValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
    },
    summaryLabel: {
        fontSize: 12,
        color: '#888',
        marginTop: 4,
    },
    summaryDivider: {
        width: 1,
        height: '100%',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: 20,
        paddingTop: 10,
    },
    historyCard: {
        backgroundColor: '#FFF',
        borderRadius: 15,
        padding: 15,
        marginBottom: 15,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    orderId: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#333',
    },
    deliveryTime: {
        fontSize: 12,
        color: '#999',
    },
    tripDetails: {
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#F0F0F0',
        paddingVertical: 10,
        marginBottom: 10,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    detailIcon: {
        fontSize: 14,
        marginRight: 8,
    },
    detailText: {
        fontSize: 14,
        color: '#666',
        flex: 1,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    statusBadge: {
        backgroundColor: '#2ECC7115',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    statusText: {
        color: '#2ECC71',
        fontSize: 10,
        fontWeight: 'bold',
    },
    earningsText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2ECC71',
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
        fontSize: 14,
        color: '#BBB',
        textAlign: 'center',
    },
});

export default DeliveryHistory;
