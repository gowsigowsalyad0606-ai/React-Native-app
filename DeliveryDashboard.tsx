import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
    Dimensions,
    Alert,
    Linking,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useAuth } from './src/AuthContext';
import api from './src/services/api';
import { Colors } from './src/theme';

const { width } = Dimensions.get('window');

const DeliveryDashboard = ({ navigation }: any) => {
    const { user, logout } = useAuth();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [stats, setStats] = useState({
        todayOrders: 0,
        todayEarnings: 0,
        totalOrders: 0,
    });

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            setLoading(true);
            const response = await api.getDeliveryStats();
            if (response.success) {
                setStats(response.data);
            }
        } catch (error) {
            console.error('Load delivery dashboard error:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadDashboardData();
    };

    if (loading && !refreshing) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <LinearGradient colors={[Colors.primary, '#FF4D00']} style={styles.header}>
                <View style={styles.headerTop}>
                    <View>
                        <Text style={styles.welcomeText}>Delivery Partner</Text>
                        <Text style={styles.partnerName}>{user?.name || 'Partner'}</Text>
                    </View>
                    <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
                        <Text style={styles.logoutIcon}>🚪</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.statusCard}>
                    <View>
                        <Text style={styles.statusLabel}>Availability</Text>
                        <Text style={styles.statusSubtext}>You are currently Online</Text>
                    </View>
                    <View style={styles.onlineBadge}>
                        <Text style={styles.onlineText}>ONLINE</Text>
                    </View>
                </View>
            </LinearGradient>

            <ScrollView
                style={styles.content}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                <View style={styles.statsContainer}>
                    <View style={styles.statBox}>
                        <Text style={styles.statIcon}>🛵</Text>
                        <Text style={styles.statNumber}>{stats.todayOrders}</Text>
                        <Text style={styles.statLabel}>Today's Trips</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statIcon}>💰</Text>
                        <Text style={styles.statNumber}>₹{stats.todayEarnings}</Text>
                        <Text style={styles.statLabel}>Today's Pay</Text>
                    </View>
                    <View style={[styles.statBox, { backgroundColor: '#FF7A0010' }]}>
                        <Text style={styles.statIcon}>🏆</Text>
                        <Text style={[styles.statNumber, { color: Colors.primary }]}>{stats.totalOrders}</Text>
                        <Text style={styles.statLabel}>Total Trips</Text>
                    </View>
                </View>

                <Text style={styles.sectionTitle}>Quick Management</Text>
                <View style={styles.menuGrid}>
                    <TouchableOpacity
                        style={[styles.menuCard, { backgroundColor: Colors.primary }]}
                        onPress={() => navigation.navigate('DeliveryOrders', { tab: 'available' })}
                    >
                        <View style={styles.menuIconBox}>
                            <Text style={styles.menuIcon}>🔍</Text>
                        </View>
                        <Text style={[styles.menuLabel, { color: '#FFF' }]}>Available Orders</Text>
                        <Text style={styles.menuSublabel}>Find new deliveries</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.menuCard, { backgroundColor: '#3498DB' }]}
                        onPress={() => navigation.navigate('DeliveryOrders', { tab: 'tasks' })}
                    >
                        <View style={styles.menuIconBox}>
                            <Text style={styles.menuIcon}>📦</Text>
                        </View>
                        <Text style={[styles.menuLabel, { color: '#FFF' }]}>My Active Tasks</Text>
                        <Text style={styles.menuSublabel}>Manage current trips</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuCardWhite} onPress={() => navigation.navigate('DeliveryHistory')}>
                        <View style={[styles.menuIconBoxSmall, { backgroundColor: '#2ECC7120' }]}>
                            <Text style={styles.menuIconSmall}>📈</Text>
                        </View>
                        <Text style={styles.menuLabelDark}>Earnings & History</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuCardWhite} onPress={() => navigation.navigate('Profile')}>
                        <View style={[styles.menuIconBoxSmall, { backgroundColor: '#95A5A620' }]}>
                            <Text style={styles.menuIconSmall}>👤</Text>
                        </View>
                        <Text style={styles.menuLabelDark}>Profile Settings</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.helpCard}>
                    <Text style={styles.helpTitle}>Rider Support</Text>
                    <Text style={styles.helpText}>Need help with a delivery? Contact our 24/7 support line.</Text>
                    <TouchableOpacity
                        style={styles.helpBtn}
                        onPress={() => Linking.openURL('tel:+918888888888')}
                    >
                        <Text style={styles.helpBtnText}>Get Help</Text>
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
    partnerName: {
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
    },
    statusLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    statusSubtext: {
        fontSize: 12,
        color: '#2ECC71',
        fontWeight: '600',
    },
    onlineBadge: {
        backgroundColor: '#2ECC71',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    onlineText: {
        color: '#FFF',
        fontSize: 10,
        fontWeight: 'bold',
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
    },
    statIcon: {
        fontSize: 20,
        marginBottom: 5,
    },
    statNumber: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    statLabel: {
        fontSize: 10,
        color: '#666',
        marginTop: 2,
        textAlign: 'center',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 15,
    },
    menuGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    menuCard: {
        width: width - 40,
        padding: 20,
        borderRadius: 20,
        marginBottom: 15,
        elevation: 4,
    },
    menuCardWhite: {
        backgroundColor: '#FFFFFF',
        width: (width - 55) / 2,
        padding: 15,
        borderRadius: 20,
        alignItems: 'center',
        marginBottom: 15,
        elevation: 2,
    },
    menuIconBox: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    menuIconBoxSmall: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    menuIcon: {
        fontSize: 24,
    },
    menuIconSmall: {
        fontSize: 20,
    },
    menuLabel: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    menuSublabel: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.7)',
        marginTop: 2,
    },
    menuLabelDark: {
        fontSize: 13,
        fontWeight: '600',
        color: '#333',
        textAlign: 'center',
    },
    helpCard: {
        backgroundColor: '#FFF',
        padding: 20,
        borderRadius: 20,
        marginTop: 10,
        marginBottom: 30,
        borderLeftWidth: 5,
        borderLeftColor: Colors.primary,
    },
    helpTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 5,
    },
    helpText: {
        fontSize: 14,
        color: '#666',
        marginBottom: 12,
    },
    helpBtn: {
        backgroundColor: '#F39C12',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    helpBtnText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 12,
    },
});

export default DeliveryDashboard;
