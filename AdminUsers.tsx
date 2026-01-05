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
} from 'react-native';
import { useTheme } from './src/ThemeContext';
import api from './src/services/api';
import LinearGradient from 'react-native-linear-gradient';

interface User {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    role: string;
    isActive: boolean;
    createdAt: string;
}

const AdminUsers: React.FC = ({ navigation }: any) => {
    const { theme } = useTheme();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await api.getAdminUsers();
            if (response.success) {
                setUsers(response.data);
            }
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleToggleStatus = async (userId: string, currentStatus: boolean) => {
        try {
            const response = await api.toggleUserStatus(userId);
            if (response.success) {
                setUsers(users.map(u => u._id === userId ? { ...u, isActive: !currentStatus } : u));
                Alert.alert('Success', response.message);
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to toggle user status');
        }
    };

    const renderUserItem = ({ item }: { item: User }) => (
        <View style={[styles.userCard, { backgroundColor: theme.colors.card }]}>
            <View style={styles.userInfo}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={styles.userDetails}>
                    <Text style={[styles.userName, { color: theme.colors.text }]}>{item.name}</Text>
                    <Text style={[styles.userEmail, { color: theme.colors.textSecondary }]}>{item.email}</Text>
                    <Text style={[styles.userDate, { color: theme.colors.textMuted }]}>
                        Joined: {new Date(item.createdAt).toLocaleDateString()}
                    </Text>
                </View>
                <View style={styles.statusContainer}>
                    <View style={[
                        styles.statusBadge,
                        { backgroundColor: item.isActive ? theme.colors.success + '20' : theme.colors.error + '20' }
                    ]}>
                        <Text style={[
                            styles.statusText,
                            { color: item.isActive ? theme.colors.success : theme.colors.error }
                        ]}>
                            {item.isActive ? 'Active' : 'Blocked'}
                        </Text>
                    </View>
                </View>
            </View>

            <View style={styles.cardActions}>
                <TouchableOpacity
                    style={[styles.actionButton, { borderColor: item.isActive ? theme.colors.error : theme.colors.success }]}
                    onPress={() => Alert.alert(
                        item.isActive ? 'Block User' : 'Unblock User',
                        `Are you sure you want to ${item.isActive ? 'block' : 'unblock'} ${item.name}?`,
                        [
                            { text: 'Cancel', style: 'cancel' },
                            { text: 'Confirm', onPress: () => handleToggleStatus(item._id, item.isActive) }
                        ]
                    )}
                >
                    <Text style={[
                        styles.actionButtonText,
                        { color: item.isActive ? theme.colors.error : theme.colors.success }
                    ]}>
                        {item.isActive ? 'Block User' : 'Unblock User'}
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.actionButton, { borderColor: theme.colors.primary }]}
                    onPress={() => navigation.navigate('AdminOrders', { userId: item._id })}
                >
                    <Text style={[styles.actionButtonText, { color: theme.colors.primary }]}>View Orders</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <LinearGradient colors={[theme.colors.primary, theme.colors.primaryDark]} style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Text style={styles.backButtonText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>User Management</Text>
                <View style={{ width: 40 }} />
            </LinearGradient>

            {loading && !refreshing ? (
                <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 50 }} />
            ) : (
                <FlatList
                    data={users}
                    keyExtractor={(item) => item._id}
                    renderItem={renderUserItem}
                    contentContainerStyle={styles.listContainer}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchUsers(); }} />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>No users found</Text>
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
    userCard: {
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#FF7A00',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: 'bold',
    },
    userDetails: {
        flex: 1,
        marginLeft: 12,
    },
    userName: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    userEmail: {
        fontSize: 14,
        marginTop: 2,
    },
    userDate: {
        fontSize: 12,
        marginTop: 4,
    },
    statusContainer: {
        paddingLeft: 8,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    statusText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    cardActions: {
        flexDirection: 'row',
        marginTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#EEEEEE',
        paddingTop: 12,
    },
    actionButton: {
        flex: 1,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
        alignItems: 'center',
        marginHorizontal: 4,
    },
    actionButtonText: {
        fontSize: 12,
        fontWeight: '600',
    },
    emptyContainer: {
        alignItems: 'center',
        marginTop: 50,
    },
    emptyText: {
        fontSize: 16,
    },
});

export default AdminUsers;
