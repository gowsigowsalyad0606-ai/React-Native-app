import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Switch,
    ActivityIndicator,
    Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import api from './src/services/api';

const RestaurantSettings = ({ navigation }: any) => {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [settings, setSettings] = useState<any>({
        name: '',
        description: '',
        phone: '',
        email: '',
        address: '',
        isOpen: false,
        deliveryFee: 0,
        minOrderAmount: 0,
    });

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            setLoading(true);
            const response = await api.getPartnerProfile();
            if (response.success) {
                const data = response.data;
                setSettings({
                    name: data.name,
                    description: data.description,
                    phone: data.contact?.phone || '',
                    email: data.contact?.email || '',
                    address: typeof data.address === 'string' ? data.address : data.address?.street || '',
                    isOpen: data.isOpen,
                    deliveryFee: data.deliveryFee || 0,
                    minOrderAmount: data.minOrderAmount || 0,
                });
            }
        } catch (error) {
            console.error('Load settings error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            const response = await api.updatePartnerProfile(settings);
            if (response.success) {
                Alert.alert('Success', 'Settings updated successfully');
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to update settings');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#FF7A00" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <LinearGradient colors={['#FF7A00', '#FF4D00']} style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Text style={styles.backBtnText}>← Dashboard</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Restaurant Settings</Text>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Basic Information</Text>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Restaurant Name</Text>
                        <TextInput
                            style={styles.input}
                            value={settings.name}
                            onChangeText={(text) => setSettings({ ...settings, name: text })}
                        />
                    </View>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Description</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            value={settings.description}
                            onChangeText={(text) => setSettings({ ...settings, description: text })}
                            multiline
                            numberOfLines={3}
                        />
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Operational Defaults</Text>
                    <View style={styles.row}>
                        <Text style={styles.rowLabel}>Open for Orders</Text>
                        <Switch
                            value={settings.isOpen}
                            onValueChange={(val) => setSettings({ ...settings, isOpen: val })}
                            trackColor={{ false: '#DDD', true: '#2ECC71' }}
                        />
                    </View>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Delivery Fee (₹)</Text>
                        <TextInput
                            style={styles.input}
                            value={settings.deliveryFee.toString()}
                            onChangeText={(text) => setSettings({ ...settings, deliveryFee: text })}
                            keyboardType="numeric"
                        />
                    </View>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Min. Order Amount (₹)</Text>
                        <TextInput
                            style={styles.input}
                            value={settings.minOrderAmount.toString()}
                            onChangeText={(text) => setSettings({ ...settings, minOrderAmount: text })}
                            keyboardType="numeric"
                        />
                    </View>
                </View>

                <TouchableOpacity
                    style={[styles.saveBtn, saving && styles.disabledBtn]}
                    onPress={handleSave}
                    disabled={saving}
                >
                    {saving ? <ActivityIndicator color="#FFF" /> : <Text style={styles.saveBtnText}>Save Changes</Text>}
                </TouchableOpacity>
            </ScrollView>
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
    section: {
        backgroundColor: '#FFF',
        borderRadius: 15,
        padding: 15,
        marginBottom: 20,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#EEE',
        paddingBottom: 8,
    },
    inputGroup: {
        marginBottom: 15,
    },
    label: {
        fontSize: 12,
        color: '#666',
        marginBottom: 5,
    },
    input: {
        borderWidth: 1,
        borderColor: '#DDD',
        borderRadius: 8,
        padding: 10,
        fontSize: 16,
        color: '#333',
    },
    textArea: {
        height: 80,
        textAlignVertical: 'top',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        marginBottom: 10,
    },
    rowLabel: {
        fontSize: 14,
        color: '#333',
        fontWeight: '600',
    },
    saveBtn: {
        backgroundColor: '#FF7A00',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 40,
    },
    saveBtnText: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    disabledBtn: {
        opacity: 0.7,
    },
});

export default RestaurantSettings;
