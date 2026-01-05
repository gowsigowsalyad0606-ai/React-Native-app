import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    ActivityIndicator,
    Alert,
    Modal,
    TextInput,
    ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import api from './src/services/api';

const AdminApplications = ({ navigation }: any) => {
    const [applications, setApplications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [rejectModalVisible, setRejectModalVisible] = useState(false);
    const [selectedApp, setSelectedApp] = useState<any>(null);
    const [rejectionReason, setRejectionReason] = useState('');
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        loadApplications();
    }, []);

    const loadApplications = async () => {
        try {
            setLoading(true);
            const response = await api.getRestaurantApplications();
            if (response.success) {
                setApplications(response.data);
            }
        } catch (error: any) {
            console.error('Failed to load applications:', error);
            Alert.alert('Error', 'Failed to load partner applications');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (appId: string) => {
        Alert.alert(
            'Approve Application',
            'Are you sure you want to approve this restaurant? This will grant them partner access immediately.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Approve',
                    onPress: async () => {
                        try {
                            setProcessing(true);
                            const response = await api.approveRestaurantApplication(appId);
                            if (response.success) {
                                Alert.alert('Success', 'Restaurant has been approved and notified!');
                                loadApplications();
                            }
                        } catch (error: any) {
                            Alert.alert('Error', error.message || 'Failed to approve application');
                        } finally {
                            setProcessing(false);
                        }
                    },
                },
            ]
        );
    };

    const handleReject = async () => {
        if (!rejectionReason.trim()) {
            Alert.alert('Error', 'Please provide a reason for rejection');
            return;
        }

        try {
            setProcessing(true);
            const response = await api.rejectRestaurantApplication(selectedApp._id, rejectionReason);
            if (response.success) {
                Alert.alert('Rejected', 'Application has been rejected.');
                setRejectModalVisible(false);
                setRejectionReason('');
                loadApplications();
            }
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to reject application');
        } finally {
            setProcessing(false);
        }
    };

    const renderItem = ({ item }: any) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <Text style={styles.restaurantName}>{item.name}</Text>
                <View style={styles.pendingBadge}>
                    <Text style={styles.pendingText}>PENDING</Text>
                </View>
            </View>

            <Text style={styles.description}>{item.description}</Text>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
                <View style={styles.infoBox}>
                    <Text style={styles.infoLabel}>FSSAI</Text>
                    <Text style={styles.infoValue}>{item.fssaiNumber}</Text>
                </View>
                <View style={styles.infoBox}>
                    <Text style={styles.infoLabel}>GSTIN</Text>
                    <Text style={styles.infoValue}>{item.gstin}</Text>
                </View>
            </View>

            <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>📍 Address:</Text>
                <Text style={styles.detailText}>
                    {item.address.street}, {item.address.city}, {item.address.state} - {item.address.zipCode}
                </Text>
            </View>

            <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>📞 Contact:</Text>
                <Text style={styles.detailText}>{item.contact.phone}</Text>
            </View>

            <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>👤 Owner:</Text>
                <Text style={styles.detailText}>{item.ownerId?.name} ({item.ownerId?.email})</Text>
            </View>

            <View style={styles.actions}>
                <TouchableOpacity
                    style={[styles.btn, styles.rejectBtn]}
                    onPress={() => {
                        setSelectedApp(item);
                        setRejectModalVisible(true);
                    }}
                >
                    <Text style={styles.rejectBtnText}>Reject</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.btn, styles.approveBtn]}
                    onPress={() => handleApprove(item._id)}
                >
                    <Text style={styles.approveBtnText}>Approve</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <LinearGradient colors={['#FF7A00', '#FF4D00']} style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Text style={styles.backBtnText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Partner Applications</Text>
            </LinearGradient>

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color="#FF7A00" />
                </View>
            ) : (
                <FlatList
                    data={applications}
                    renderItem={renderItem}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={styles.list}
                    ListEmptyComponent={
                        <View style={styles.empty}>
                            <Text style={styles.emptyIcon}>📂</Text>
                            <Text style={styles.emptyText}>No pending applications</Text>
                        </View>
                    }
                />
            )}

            <Modal visible={rejectModalVisible} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Reject Application</Text>
                        <Text style={styles.modalSub}>Provide a reason for the owner to correct.</Text>

                        <TextInput
                            style={styles.modalInput}
                            placeholder="e.g. Invalid FSSAI number, documents missing..."
                            multiline
                            numberOfLines={4}
                            value={rejectionReason}
                            onChangeText={setRejectionReason}
                        />

                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={styles.modalCancel}
                                onPress={() => setRejectModalVisible(false)}
                            >
                                <Text style={styles.modalCancelText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.modalConfirm}
                                onPress={handleReject}
                                disabled={processing}
                            >
                                {processing ? <ActivityIndicator color="#FFF" /> : <Text style={styles.modalConfirmText}>Confirm Reject</Text>}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {processing && !rejectModalVisible && (
                <View style={styles.loadingOverlay}>
                    <ActivityIndicator size="large" color="#FF7A00" />
                </View>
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
        flexDirection: 'row',
        alignItems: 'center',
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
        marginLeft: 10,
    },
    list: {
        padding: 15,
    },
    card: {
        backgroundColor: '#FFF',
        borderRadius: 15,
        padding: 16,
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
        marginBottom: 8,
    },
    restaurantName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        flex: 1,
    },
    pendingBadge: {
        backgroundColor: '#FFF4E5',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    pendingText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#FF7A00',
    },
    description: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
        marginBottom: 12,
    },
    divider: {
        height: 1,
        backgroundColor: '#EEE',
        marginVertical: 12,
    },
    infoRow: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    infoBox: {
        flex: 1,
    },
    infoLabel: {
        fontSize: 10,
        color: '#999',
        fontWeight: '600',
        marginBottom: 2,
    },
    infoValue: {
        fontSize: 14,
        color: '#444',
        fontWeight: 'bold',
    },
    detailRow: {
        flexDirection: 'row',
        marginBottom: 8,
    },
    detailLabel: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#555',
        width: 80,
    },
    detailText: {
        fontSize: 13,
        color: '#666',
        flex: 1,
    },
    actions: {
        flexDirection: 'row',
        marginTop: 15,
        gap: 10,
    },
    btn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center',
    },
    approveBtn: {
        backgroundColor: '#2ECC71',
    },
    approveBtnText: {
        color: '#FFF',
        fontWeight: 'bold',
    },
    rejectBtn: {
        backgroundColor: '#FFF',
        borderWidth: 1,
        borderColor: '#E74C3C',
    },
    rejectBtnText: {
        color: '#E74C3C',
        fontWeight: 'bold',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    empty: {
        paddingVertical: 100,
        alignItems: 'center',
    },
    emptyIcon: {
        fontSize: 60,
        marginBottom: 10,
    },
    emptyText: {
        fontSize: 16,
        color: '#999',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: '#FFF',
        borderRadius: 20,
        padding: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    modalSub: {
        fontSize: 14,
        color: '#666',
        marginBottom: 15,
    },
    modalInput: {
        borderWidth: 1,
        borderColor: '#DDD',
        borderRadius: 10,
        padding: 12,
        height: 100,
        textAlignVertical: 'top',
        marginBottom: 20,
    },
    modalActions: {
        flexDirection: 'row',
        gap: 10,
    },
    modalCancel: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
    },
    modalCancelText: {
        color: '#666',
        fontWeight: 'bold',
    },
    modalConfirm: {
        flex: 2,
        backgroundColor: '#E74C3C',
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center',
    },
    modalConfirmText: {
        color: '#FFF',
        fontWeight: 'bold',
    },
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(255,255,255,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    }
});

export default AdminApplications;
