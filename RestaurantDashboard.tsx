import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
    Switch,
    Alert,
    Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useAuth } from './src/AuthContext';
import api from './src/services/api';

const { width } = Dimensions.get('window');

const RestaurantDashboard = ({ navigation }: any) => {
    const { user, logout } = useAuth();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [restaurant, setRestaurant] = useState<any>(null);
    const [stats, setStats] = useState({
        todayOrders: 0,
        todayEarnings: 0,
        pendingOrders: 0,
    });

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            setLoading(true);
            const response = await api.getPartnerProfile(); // Need to implement this in api.ts
            if (response.success) {
                setRestaurant(response.data);
            }

            const statsResponse = await api.getPartnerStats();
            if (statsResponse.success) {
                setStats(statsResponse.data);
            }
        } catch (error) {
            console.error('Load dashboard error:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleToggleStatus = async () => {
        try {
            const response = await api.toggleMyRestaurantStatus();
            if (response.success) {
                setRestaurant({ ...restaurant, isOpen: response.isOpen });
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to update status');
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadDashboardData();
    };

    if (loading && !refreshing) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#FF7A00" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <LinearGradient colors={['#FF7A00', '#FF4D00']} style={styles.header}>
                <View style={styles.headerTop}>
                    <View>
                        <Text style={styles.welcomeText}>Partner Dashboard</Text>
                        <Text style={styles.restaurantName}>{restaurant?.name || 'Loading...'}</Text>
                    </View>
                    <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
                        <Text style={styles.logoutIcon}>🚪</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.statusCard}>
                    <View>
                        <Text style={styles.statusLabel}>Accepting Orders</Text>
                        <Text style={styles.statusSubtext}>Currently: {restaurant?.isOpen ? 'Open' : 'Closed'}</Text>
                    </View>
                    <Switch
                        value={restaurant?.isOpen}
                        onValueChange={handleToggleStatus}
                        trackColor={{ false: '#767577', true: '#2ECC71' }}
                        thumbColor={'#f4f3f4'}
                    />
                </View>
            </LinearGradient>

            <ScrollView
                style={styles.content}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                <View style={styles.statsContainer}>
                    <View style={styles.statBox}>
                        <Text style={styles.statIcon}>📦</Text>
                        <Text style={styles.statNumber}>{stats.todayOrders}</Text>
                        <Text style={styles.statLabel}>Today's Orders</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statIcon}>💰</Text>
                        <Text style={styles.statNumber}>₹{stats.todayEarnings}</Text>
                        <Text style={styles.statLabel}>Today's Earnings</Text>
                    </View>
                    <View style={[styles.statBox, { backgroundColor: '#FF7A0010' }]}>
                        <Text style={styles.statIcon}>⏳</Text>
                        <Text style={[styles.statNumber, { color: '#FF7A00' }]}>{stats.pendingOrders}</Text>
                        <Text style={styles.statLabel}>Pending</Text>
                    </View>
                </View>

                <Text style={styles.sectionTitle}>Quick Management</Text>
                <View style={styles.menuGrid}>
                    <TouchableOpacity style={styles.menuCard} onPress={() => navigation.navigate('RestaurantOrders')}>
                        <View style={[styles.menuIconBox, { backgroundColor: '#3498DB20' }]}>
                            <Text style={styles.menuIcon}>📋</Text>
                        </View>
                        <Text style={styles.menuLabel}>Orders</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuCard} onPress={() => navigation.navigate('RestaurantMenu')}>
                        <View style={[styles.menuIconBox, { backgroundColor: '#2ECC7120' }]}>
                            <Text style={styles.menuIcon}>🍴</Text>
                        </View>
                        <Text style={styles.menuLabel}>Menu Management</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuCard} onPress={() => navigation.navigate('RestaurantStats')}>
                        <View style={[styles.menuIconBox, { backgroundColor: '#9B59B620' }]}>
                            <Text style={styles.menuIcon}>📈</Text>
                        </View>
                        <Text style={styles.menuLabel}>Earnings & Stats</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuCard} onPress={() => navigation.navigate('RestaurantSettings')}>
                        <View style={[styles.menuIconBox, { backgroundColor: '#95A5A620' }]}>
                            <Text style={styles.menuIcon}>⚙️</Text>
                        </View>
                        <Text style={styles.menuLabel}>Settings</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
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
    header: {
        paddingTop: 60,
        paddingBottom: 30,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    welcomeText: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.8)',
    },
    restaurantName: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    logoutBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoutIcon: {
        fontSize: 20,
    },
    statusCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 15,
        padding: 15,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    statusLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333333',
    },
    statusSubtext: {
        fontSize: 12,
        color: '#666666',
        marginTop: 2,
    },
    content: {
        flex: 1,
        padding: 20,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 25,
    },
    statBox: {
        backgroundColor: '#FFFFFF',
        width: (width - 60) / 3,
        padding: 15,
        borderRadius: 15,
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
    },
    statIcon: {
        fontSize: 20,
        marginBottom: 5,
    },
    statNumber: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333333',
    },
    statLabel: {
        fontSize: 10,
        color: '#666666',
        marginTop: 2,
        textAlign: 'center',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333333',
        marginBottom: 15,
    },
    menuGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    menuCard: {
        backgroundColor: '#FFFFFF',
        width: (width - 55) / 2,
        padding: 20,
        borderRadius: 20,
        alignItems: 'center',
        marginBottom: 15,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
    },
    menuIconBox: {
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    menuIcon: {
        fontSize: 30,
    },
    menuLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333333',
    },
});

export default RestaurantDashboard;
