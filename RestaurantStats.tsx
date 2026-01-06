import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Dimensions,
    Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import api from './src/services/api';

const { width } = Dimensions.get('window');

const RestaurantStats = ({ navigation }: any) => {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<any>({
        totalEarnings: 0,
        todayEarnings: 0,
        totalOrders: 0,
        todayOrders: 0,
        avgOrderValue: 0,
        recentOrders: [],
    });
    const [showHistory, setShowHistory] = useState(false);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            setLoading(true);
            const response = await api.getPartnerStats();
            if (response.success) {
                setStats(response.data);
            }
        } catch (error) {
            console.error('Load stats error:', error);
        } finally {
            setLoading(false);
        }
    };

    const StatCard = ({ title, value, subValue, color, icon }: any) => (
        <View style={styles.statCard}>
            <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
                <Text style={styles.statIcon}>{icon}</Text>
            </View>
            <View style={styles.statInfo}>
                <Text style={styles.statTitle}>{title}</Text>
                <Text style={[styles.statValue, { color }]}>{value}</Text>
                {subValue && <Text style={styles.statSubValue}>{subValue}</Text>}
            </View>
        </View>
    );

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <View style={styles.container}>
            <LinearGradient colors={['#FF7A00', '#FF4D00']} style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Text style={styles.backBtnText}>← Dashboard</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Earnings & Stats</Text>
            </LinearGradient>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#FF7A00" />
                </View>
            ) : (
                <ScrollView contentContainerStyle={styles.content}>
                    <View style={styles.mainEarnings}>
                        <Text style={styles.mainEarningsLabel}>Total Earnings</Text>
                        <Text style={styles.mainEarningsValue}>₹{stats.totalEarnings?.toLocaleString()}</Text>
                    </View>

                    <View style={styles.statsGrid}>
                        <StatCard
                            title="Today's Earnings"
                            value={`₹${stats.todayEarnings?.toLocaleString()}`}
                            subValue="From today's orders"
                            color="#2ECC71"
                            icon="💰"
                        />
                        <StatCard
                            title="Total Orders"
                            value={stats.totalOrders}
                            subValue="Lifetime"
                            color="#3498DB"
                            icon="📦"
                        />
                        <StatCard
                            title="Today's Orders"
                            value={stats.todayOrders}
                            subValue="Pending & Completed"
                            color="#F39C12"
                            icon="📊"
                        />
                        <StatCard
                            title="Avg. Order Value"
                            value={`₹${stats.avgOrderValue?.toFixed(2)}`}
                            subValue="Per successful order"
                            color="#9B59B6"
                            icon="📈"
                        />
                    </View>

                    <TouchableOpacity
                        style={styles.payoutBtn}
                        onPress={() => setShowHistory(!showHistory)}
                    >
                        <Text style={styles.payoutBtnText}>
                            {showHistory ? 'Hide Earnings History ▲' : 'View Earnings History ▼'}
                        </Text>
                    </TouchableOpacity>

                    {showHistory && (
                        <View style={styles.historyContainer}>
                            <Text style={styles.historyTitle}>Recent Earnings</Text>
                            {stats.recentOrders && stats.recentOrders.length > 0 ? (
                                stats.recentOrders.map((order: any, index: number) => (
                                    <View key={index} style={styles.historyItem}>
                                        <View style={styles.historyLeft}>
                                            <Text style={styles.historyOrderId}>
                                                Order #{order._id?.slice(-6)}
                                            </Text>
                                            <Text style={styles.historyDate}>
                                                {formatDate(order.createdAt)}
                                            </Text>
                                        </View>
                                        <View style={styles.historyRight}>
                                            <Text style={styles.historyAmount}>
                                                ₹{order.total?.toFixed(2)}
                                            </Text>
                                            <View style={[
                                                styles.historyStatus,
                                                { backgroundColor: order.status === 'delivered' ? '#2ECC7120' : '#F1C40F20' }
                                            ]}>
                                                <Text style={[
                                                    styles.historyStatusText,
                                                    { color: order.status === 'delivered' ? '#2ECC71' : '#F1C40F' }
                                                ]}>
                                                    {order.status?.toUpperCase()}
                                                </Text>
                                            </View>
                                        </View>
                                    </View>
                                ))
                            ) : (
                                <Text style={styles.noHistory}>No order history yet</Text>
                            )}
                        </View>
                    )}
                </ScrollView>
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
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        padding: 20,
    },
    mainEarnings: {
        backgroundColor: '#FFF',
        borderRadius: 20,
        padding: 25,
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        marginBottom: 20,
    },
    mainEarningsLabel: {
        fontSize: 14,
        color: '#666',
        marginBottom: 5,
    },
    mainEarningsValue: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#333',
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    statCard: {
        backgroundColor: '#FFF',
        width: (width - 60) / 2,
        borderRadius: 15,
        padding: 15,
        marginBottom: 15,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    statIcon: {
        fontSize: 20,
    },
    statInfo: {},
    statTitle: {
        fontSize: 12,
        color: '#888',
        marginBottom: 4,
    },
    statValue: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    statSubValue: {
        fontSize: 10,
        color: '#BBB',
        marginTop: 2,
    },
    payoutBtn: {
        backgroundColor: '#FFF',
        borderWidth: 1,
        borderColor: '#FF7A00',
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 10,
    },
    payoutBtnText: {
        color: '#FF7A00',
        fontSize: 16,
        fontWeight: 'bold',
    },
    historyContainer: {
        backgroundColor: '#FFF',
        borderRadius: 15,
        padding: 15,
        marginTop: 15,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
    },
    historyTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 15,
    },
    historyItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    historyLeft: {
        flex: 1,
    },
    historyOrderId: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
    },
    historyDate: {
        fontSize: 12,
        color: '#999',
        marginTop: 2,
    },
    historyRight: {
        alignItems: 'flex-end',
    },
    historyAmount: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2ECC71',
    },
    historyStatus: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 10,
        marginTop: 4,
    },
    historyStatusText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    noHistory: {
        fontSize: 14,
        color: '#999',
        textAlign: 'center',
        padding: 20,
    },
});

export default RestaurantStats;
