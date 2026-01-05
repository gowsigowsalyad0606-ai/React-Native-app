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
import { useTheme } from './src/ThemeContext';
import api from './src/services/api';
import LinearGradient from 'react-native-linear-gradient';

const { width } = Dimensions.get('window');

interface PayoutSummary {
    _id: string; // restaurantId
    restaurantName: string;
    totalEarnings: number;
    orderCount: number;
    commission: number;
    netPayout: number;
    status: 'pending' | 'processed';
}

const AdminPayouts: React.FC = ({ navigation }: any) => {
    const { theme } = useTheme();
    const [payouts, setPayouts] = useState<PayoutSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchPayouts();
    }, []);

    const fetchPayouts = async () => {
        try {
            setLoading(true);
            const response = await api.getAdminPayouts();
            if (response.success) {
                setPayouts(response.data);
            }
        } catch (error) {
            console.error('Error fetching payouts:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleProcessPayout = async (restaurantId: string, restaurantName: string, amount: number) => {
        Alert.alert(
            'Process Payout',
            `Confirm payout of ₹${amount.toFixed(2)} to ${restaurantName}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Confirm',
                    onPress: async () => {
                        try {
                            const response = await api.processAdminPayout(restaurantId, amount);
                            if (response.success) {
                                Alert.alert('Success', response.message);
                                fetchPayouts();
                            }
                        } catch (error) {
                            Alert.alert('Error', 'Failed to process payout');
                        }
                    }
                }
            ]
        );
    };

    const renderPayoutItem = ({ item }: { item: PayoutSummary }) => (
        <View style={[styles.payoutCard, { backgroundColor: theme.colors.card }]}>
            <View style={styles.cardHeader}>
                <View style={styles.restaurantIcon}>
                    <Text style={styles.iconText}>🏪</Text>
                </View>
                <View style={styles.restaurantInfo}>
                    <Text style={[styles.restaurantName, { color: theme.colors.text }]}>{item.restaurantName}</Text>
                    <Text style={[styles.orderCount, { color: theme.colors.textSecondary }]}>{item.orderCount} orders completed</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: item.status === 'processed' ? theme.colors.success + '20' : '#F1C40F20' }]}>
                    <Text style={[styles.statusText, { color: item.status === 'processed' ? theme.colors.success : '#F39C12' }]}>
                        {item.status.toUpperCase()}
                    </Text>
                </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.amountGrid}>
                <View style={styles.amountItem}>
                    <Text style={[styles.amountLabel, { color: theme.colors.textSecondary }]}>Total Sales</Text>
                    <Text style={[styles.amountValue, { color: theme.colors.text }]}>₹{item.totalEarnings.toFixed(2)}</Text>
                </View>
                <View style={styles.amountItem}>
                    <Text style={[styles.amountLabel, { color: theme.colors.textSecondary }]}>Platform Fee (15%)</Text>
                    <Text style={[styles.amountValue, { color: theme.colors.error }]}>-₹{item.commission.toFixed(2)}</Text>
                </View>
            </View>

            <View style={[styles.netContainer, { backgroundColor: theme.colors.primary + '10' }]}>
                <Text style={[styles.netLabel, { color: theme.colors.text }]}>Net Payout</Text>
                <Text style={[styles.netValue, { color: theme.colors.primary }]}>₹{item.netPayout.toFixed(2)}</Text>
            </View>

            <TouchableOpacity
                style={[styles.processButton, { backgroundColor: theme.colors.primary }]}
                onPress={() => handleProcessPayout(item._id, item.restaurantName, item.netPayout)}
            >
                <Text style={styles.processButtonText}>Process Payout</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <LinearGradient colors={[theme.colors.primary, theme.colors.primaryDark]} style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Text style={styles.backButtonText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Merchant Payouts</Text>
                <View style={{ width: 40 }} />
            </LinearGradient>

            {loading && !refreshing ? (
                <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 50 }} />
            ) : (
                <FlatList
                    data={payouts}
                    keyExtractor={(item) => item._id}
                    renderItem={renderPayoutItem}
                    contentContainerStyle={styles.listContainer}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchPayouts(); }} />
                    }
                    ListHeaderComponent={
                        <View style={styles.summaryBox}>
                            <Text style={[styles.summaryTitle, { color: theme.colors.textSecondary }]}>Total Pending Payouts</Text>
                            <Text style={[styles.summaryAmount, { color: theme.colors.primary }]}>
                                ₹{(payouts.reduce((acc, curr) => acc + curr.netPayout, 0)).toFixed(2)}
                            </Text>
                        </View>
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyIcon}>💰</Text>
                            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>No pending payouts found</Text>
                            <Text style={[styles.emptySubtext, { color: theme.colors.textMuted }]}>
                                Incoming funds will appear here once orders are delivered.
                            </Text>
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
    },
    header: {
        paddingTop: 50,
        paddingBottom: 20,
        paddingHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
    },
    backButtonText: {
        fontSize: 24,
        color: '#FFFFFF',
    },
    listContainer: {
        padding: 16,
    },
    summaryBox: {
        alignItems: 'center',
        marginBottom: 24,
        marginTop: 8,
    },
    summaryTitle: {
        fontSize: 14,
        marginBottom: 4,
    },
    summaryAmount: {
        fontSize: 32,
        fontWeight: 'bold',
    },
    payoutCard: {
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
        alignItems: 'center',
    },
    restaurantIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#EEEEEE',
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconText: {
        fontSize: 20,
    },
    restaurantInfo: {
        flex: 1,
        marginLeft: 12,
    },
    restaurantName: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    orderCount: {
        fontSize: 12,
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
    divider: {
        height: 1,
        backgroundColor: '#EEEEEE',
        marginVertical: 16,
    },
    amountGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    amountItem: {
        flex: 1,
    },
    amountLabel: {
        fontSize: 12,
        marginBottom: 4,
    },
    amountValue: {
        fontSize: 15,
        fontWeight: '600',
    },
    netContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 12,
        borderRadius: 12,
        marginBottom: 16,
    },
    netLabel: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    netValue: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    processButton: {
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
    },
    processButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 14,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 60,
    },
    emptyIcon: {
        fontSize: 64,
        marginBottom: 16,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 14,
        textAlign: 'center',
        paddingHorizontal: 40,
    },
});

export default AdminPayouts;
