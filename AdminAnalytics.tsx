import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    Dimensions,
} from 'react-native';
import { useTheme } from './src/ThemeContext';
import api from './src/services/api';
import LinearGradient from 'react-native-linear-gradient';

const { width } = Dimensions.get('window');

interface AnalyticsData {
    salesByStatus: Array<{ _id: string; count: number; totalRevenue: number }>;
    dailyRevenue: Array<{ _id: string; revenue: number; orders: number }>;
    topItems: Array<{ _id: string; quantity: number; revenue: number }>;
}

const AdminAnalytics: React.FC = ({ navigation }: any) => {
    const { theme } = useTheme();
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            const response = await api.getAdminAnalytics();
            if (response.success) {
                setData(response.data);
            }
        } catch (error) {
            console.error('Error fetching analytics:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const renderRevenueBars = () => {
        if (!data?.dailyRevenue || data.dailyRevenue.length === 0) return null;

        const maxRevenue = Math.max(...data.dailyRevenue.map(d => d.revenue));

        return (
            <View style={[styles.chartContainer, { backgroundColor: theme.colors.card }]}>
                <Text style={[styles.chartTitle, { color: theme.colors.text }]}>Last 7 Days Revenue</Text>
                <View style={styles.barChart}>
                    {data.dailyRevenue.map((day, index) => (
                        <View key={index} style={styles.barColumn}>
                            <View style={[
                                styles.bar,
                                {
                                    height: maxRevenue > 0 ? (day.revenue / maxRevenue) * 150 : 0,
                                    backgroundColor: theme.colors.primary
                                }
                            ]} />
                            <Text style={[styles.barLabel, { color: theme.colors.textSecondary }]}>
                                {day._id.split('-').slice(1).join('/')}
                            </Text>
                            <Text style={[styles.barValue, { color: theme.colors.text }]}>₹{day.revenue.toFixed(0)}</Text>
                        </View>
                    ))}
                </View>
            </View>
        );
    };

    const renderTopItems = () => {
        if (!data?.topItems || data.topItems.length === 0) return null;

        return (
            <View style={[styles.section, { backgroundColor: theme.colors.card }]}>
                <Text style={[styles.chartTitle, { color: theme.colors.text }]}>Top Selling Items</Text>
                {data.topItems.map((item, index) => (
                    <View key={index} style={styles.topItemRow}>
                        <View style={styles.itemRank}>
                            <Text style={styles.rankText}>{index + 1}</Text>
                        </View>
                        <View style={styles.itemInfo}>
                            <Text style={[styles.itemName, { color: theme.colors.text }]}>{item._id}</Text>
                            <Text style={[styles.itemStats, { color: theme.colors.textSecondary }]}>
                                {item.quantity} units sold
                            </Text>
                        </View>
                        <Text style={[styles.itemRevenue, { color: theme.colors.primary }]}>
                            ₹{item.revenue.toFixed(2)}
                        </Text>
                    </View>
                ))}
            </View>
        );
    };

    const renderStatsSummary = () => {
        if (!data?.salesByStatus) return null;

        const totalOrders = data.salesByStatus.reduce((acc, curr) => acc + curr.count, 0);
        const totalRevenue = data.salesByStatus.reduce((acc, curr) => acc + curr.totalRevenue, 0);

        return (
            <View style={styles.summaryGrid}>
                <View style={[styles.summaryCard, { backgroundColor: theme.colors.card }]}>
                    <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>Total Orders</Text>
                    <Text style={[styles.summaryValue, { color: theme.colors.text }]}>{totalOrders}</Text>
                </View>
                <View style={[styles.summaryCard, { backgroundColor: theme.colors.card }]}>
                    <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>Total Revenue</Text>
                    <Text style={[styles.summaryValue, { color: theme.colors.primary }]}>₹{totalRevenue.toFixed(2)}</Text>
                </View>
            </View>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <LinearGradient colors={[theme.colors.primary, theme.colors.primaryDark]} style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Text style={styles.backButtonText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Detailed Analytics</Text>
                <View style={{ width: 40 }} />
            </LinearGradient>

            {loading && !refreshing ? (
                <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 50 }} />
            ) : (
                <ScrollView
                    style={styles.content}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchAnalytics(); }} />
                    }
                >
                    {renderStatsSummary()}
                    {renderRevenueBars()}
                    {renderTopItems()}

                    <View style={[styles.section, { backgroundColor: theme.colors.card, marginBottom: 40 }]}>
                        <Text style={[styles.chartTitle, { color: theme.colors.text }]}>Order Status Distribution</Text>
                        {data?.salesByStatus.map((status, index) => (
                            <View key={index} style={styles.statusRow}>
                                <View style={styles.statusHeader}>
                                    <Text style={[styles.statusName, { color: theme.colors.text }]}>
                                        {status._id.charAt(0).toUpperCase() + status._id.slice(1)}
                                    </Text>
                                    <Text style={[styles.statusCount, { color: theme.colors.textSecondary }]}>
                                        {status.count} orders
                                    </Text>
                                </View>
                                <View style={styles.progressBg}>
                                    <View style={[
                                        styles.progressFill,
                                        {
                                            width: `${(status.count / (data.salesByStatus.reduce((a, b) => a + b.count, 0)) * 100)}%`,
                                            backgroundColor: theme.colors.primary
                                        }
                                    ]} />
                                </View>
                            </View>
                        ))}
                    </View>
                </ScrollView>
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
    content: {
        padding: 16,
    },
    summaryGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    summaryCard: {
        width: (width - 44) / 2,
        padding: 16,
        borderRadius: 16,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    summaryLabel: {
        fontSize: 12,
        marginBottom: 4,
    },
    summaryValue: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    chartContainer: {
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        elevation: 2,
    },
    chartTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    barChart: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        height: 200,
        paddingBottom: 20,
    },
    barColumn: {
        alignItems: 'center',
        flex: 1,
    },
    bar: {
        width: 12,
        borderRadius: 6,
    },
    barLabel: {
        fontSize: 10,
        marginTop: 8,
    },
    barValue: {
        fontSize: 9,
        fontWeight: 'bold',
        marginTop: 2,
    },
    section: {
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        elevation: 2,
    },
    topItemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#EEEEEE',
    },
    itemRank: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#FF7A0020',
        justifyContent: 'center',
        alignItems: 'center',
    },
    rankText: {
        color: '#FF7A00',
        fontWeight: 'bold',
        fontSize: 12,
    },
    itemInfo: {
        flex: 1,
        marginLeft: 12,
    },
    itemName: {
        fontSize: 14,
        fontWeight: '600',
    },
    itemStats: {
        fontSize: 12,
        marginTop: 2,
    },
    itemRevenue: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    statusRow: {
        marginBottom: 16,
    },
    statusHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    statusName: {
        fontSize: 14,
        fontWeight: '600',
    },
    statusCount: {
        fontSize: 12,
    },
    progressBg: {
        height: 8,
        backgroundColor: '#EEEEEE',
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 4,
    },
});

export default AdminAnalytics;
