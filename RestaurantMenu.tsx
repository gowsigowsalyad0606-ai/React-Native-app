import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Switch,
    ActivityIndicator,
    Image,
    RefreshControl,
    Alert,
    Modal,
    TextInput,
    ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import api from './src/services/api';

// Check if image picker is available
const getImagePickerModule = () => {
    try {
        const module = require('react-native-image-picker');
        if (module && typeof module.launchImageLibrary === 'function') {
            return module;
        }
        return null;
    } catch (e) {
        return null;
    }
};

const RestaurantMenu = ({ navigation }: any) => {
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [menuItems, setMenuItems] = useState<any[]>([]);
    const [restaurantId, setRestaurantId] = useState<string>('');

    // Modal & Form State
    const [modalVisible, setModalVisible] = useState(false);
    const [editingItem, setEditingItem] = useState<any>(null);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        category: 'Main Course',
        isVeg: true,
        preparationTime: '20 mins',
        image: '',
    });

    const categories = ['Appetizers', 'Main Course', 'Desserts', 'Beverages', 'Pizza', 'Burgers', 'Salads', 'Sides'];

    useEffect(() => {
        loadMenu();
    }, []);

    const loadMenu = async () => {
        try {
            setLoading(true);
            const profile = await api.getPartnerProfile();
            if (profile.success && profile.data._id) {
                setRestaurantId(profile.data._id);
                const response = await api.getMenuItems(profile.data._id);
                if (response.success) {
                    const items = response.data.menuItems || response.data;
                    setMenuItems(Array.isArray(items) ? items : []);
                }
            }
        } catch (error) {
            console.error('Load menu error:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleSave = async () => {
        if (!formData.name || !formData.price || !formData.description) {
            Alert.alert('Error', 'Please fill in all required fields');
            return;
        }

        try {
            setSaving(true);
            const itemData = {
                ...formData,
                price: parseFloat(formData.price),
                restaurantId: restaurantId,
            };

            let response;
            if (editingItem) {
                response = await api.updatePartnerMenuItem(editingItem._id, itemData);
            } else {
                response = await api.createPartnerMenuItem(itemData);
            }

            if (response.success) {
                Alert.alert('Success', `Item ${editingItem ? 'updated' : 'added'} successfully`);
                setModalVisible(false);
                loadMenu();
            } else {
                // Better error reporting for validation errors
                let errorMsg = response.message || 'Failed to save item';
                if (response.errors && Array.isArray(response.errors) && response.errors.length > 0) {
                    errorMsg = response.errors.map((e: any) => `${e.path || e.param}: ${e.msg}`).join('\n');
                }
                Alert.alert('Validation Error', errorMsg);
            }
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to save item');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = (itemId: string) => {
        Alert.alert(
            'Delete Item',
            'Are you sure you want to delete this item? This action cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const response = await api.deletePartnerMenuItem(itemId);
                            if (response.success) {
                                Alert.alert('Deleted', 'Item removed from menu');
                                loadMenu();
                            }
                        } catch (error: any) {
                            Alert.alert('Error', error.message || 'Failed to delete item');
                        }
                    },
                },
            ]
        );
    };

    const handleToggleAvailability = async (itemId: string, currentStatus: boolean) => {
        try {
            setMenuItems(prev => prev.map(item =>
                item._id === itemId ? { ...item, isAvailable: !currentStatus } : item
            ));

            const response = await api.toggleFoodItemAvailability(itemId);
            if (!response.success) throw new Error();
        } catch (error) {
            Alert.alert('Error', 'Failed to update availability');
            setMenuItems(prev => prev.map(item =>
                item._id === itemId ? { ...item, isAvailable: currentStatus } : item
            ));
        }
    };

    const openModal = (item: any = null) => {
        if (item) {
            setEditingItem(item);
            setFormData({
                name: item.name,
                description: item.description,
                price: item.price.toString(),
                category: item.category || 'Main Course',
                isVeg: item.isVeg ?? true,
                preparationTime: item.preparationTime || '20 mins',
                image: item.image || '',
            });
        } else {
            setEditingItem(null);
            setFormData({
                name: '',
                description: '',
                price: '',
                category: 'Main Course',
                isVeg: true,
                preparationTime: '20 mins',
                image: '',
            });
        }
        setModalVisible(true);
    };

    const pickImage = async () => {
        const ImagePicker = getImagePickerModule();

        if (!ImagePicker) {
            Alert.alert(
                'Image Picker Not Available',
                'Please enter the image URL manually or install react-native-image-picker.',
                [{ text: 'OK' }]
            );
            return;
        }

        Alert.alert(
            'Item Image',
            'Choose an option',
            [
                {
                    text: 'Camera',
                    onPress: async () => {
                        try {
                            const result = await ImagePicker.launchCamera({
                                mediaType: 'photo',
                                quality: 0.7,
                                maxWidth: 1024,
                                maxHeight: 1024,
                                includeBase64: true,
                            });

                            if (result.assets && result.assets[0]) {
                                const asset = result.assets[0];
                                const imageUri = asset.base64
                                    ? `data:${asset.type || 'image/jpeg'};base64,${asset.base64}`
                                    : asset.uri;
                                setFormData({ ...formData, image: imageUri || '' });
                            }
                        } catch (error) {
                            Alert.alert('Error', 'Failed to open camera');
                        }
                    },
                },
                {
                    text: 'Gallery',
                    onPress: async () => {
                        try {
                            const result = await ImagePicker.launchImageLibrary({
                                mediaType: 'photo',
                                quality: 0.7,
                                maxWidth: 1024,
                                maxHeight: 1024,
                                includeBase64: true,
                            });

                            if (result.assets && result.assets[0]) {
                                const asset = result.assets[0];
                                const imageUri = asset.base64
                                    ? `data:${asset.type || 'image/jpeg'};base64,${asset.base64}`
                                    : asset.uri;
                                setFormData({ ...formData, image: imageUri || '' });
                            }
                        } catch (error) {
                            Alert.alert('Error', 'Failed to open gallery');
                        }
                    },
                },
                { text: 'Cancel', style: 'cancel' },
            ]
        );
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.itemCard}>
            <Image
                source={{ uri: item.image || 'https://via.placeholder.com/100?text=Food' }}
                style={styles.itemImage}
            />
            <View style={styles.itemInfo}>
                <View style={styles.itemHeader}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <View style={[styles.vegIndicator, { borderColor: item.isVeg ? '#2ECC71' : '#E74C3C' }]}>
                        <View style={[styles.vegDot, { backgroundColor: item.isVeg ? '#2ECC71' : '#E74C3C' }]} />
                    </View>
                </View>
                <Text style={styles.itemCategory}>{item.category}</Text>
                <Text style={styles.itemPrice}>₹{item.price}</Text>

                <View style={styles.itemActions}>
                    <TouchableOpacity style={styles.actionBtn} onPress={() => openModal(item)}>
                        <Text style={styles.actionBtnText}>✏️ Edit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionBtn} onPress={() => handleDelete(item._id)}>
                        <Text style={[styles.actionBtnText, { color: '#E74C3C' }]}>🗑️ Delete</Text>
                    </TouchableOpacity>
                </View>
            </View>
            <View style={styles.availabilityArea}>
                <Switch
                    value={item.isAvailable}
                    onValueChange={() => handleToggleAvailability(item._id, item.isAvailable)}
                    trackColor={{ false: '#E74C3C30', true: '#2ECC7130' }}
                    thumbColor={item.isAvailable ? '#2ECC71' : '#E74C3C'}
                />
                <Text style={[styles.statusText, { color: item.isAvailable ? '#2ECC71' : '#E74C3C' }]}>
                    {item.isAvailable ? 'Live' : 'Off'}
                </Text>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <LinearGradient colors={['#FF7A00', '#FF4D00']} style={styles.header}>
                <View style={styles.headerTop}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                        <Text style={styles.backBtnText}>← Dashboard</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.addBtn} onPress={() => openModal()}>
                        <Text style={styles.addBtnText}>+ Add Item</Text>
                    </TouchableOpacity>
                </View>
                <Text style={styles.headerTitle}>Menu Management</Text>
                <Text style={styles.headerSubtitle}>Manage your restaurant's digital menu</Text>
            </LinearGradient>

            {loading && !refreshing ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color="#FF7A00" />
                </View>
            ) : (
                <FlatList
                    data={menuItems}
                    renderItem={renderItem}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={styles.listContent}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadMenu(); }} />}
                    ListEmptyComponent={
                        <View style={styles.empty}>
                            <Text style={styles.emptyIcon}>🍽️</Text>
                            <Text style={styles.emptyText}>Your menu is empty.</Text>
                            <TouchableOpacity style={styles.emptyAddBtn} onPress={() => openModal()}>
                                <Text style={styles.emptyAddBtnText}>Add Your First Item</Text>
                            </TouchableOpacity>
                        </View>
                    }
                />
            )}

            <Modal visible={modalVisible} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{editingItem ? 'Edit Item' : 'Add New Item'}</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <Text style={styles.closeBtn}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalForm}>
                            <Text style={styles.label}>Item Name *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="e.g. Cheese Burst Pizza"
                                value={formData.name}
                                onChangeText={t => setFormData({ ...formData, name: t })}
                            />

                            <Text style={styles.label}>Description *</Text>
                            <TextInput
                                style={[styles.input, styles.textArea]}
                                placeholder="Briefly describe the item..."
                                multiline
                                numberOfLines={3}
                                value={formData.description}
                                onChangeText={t => setFormData({ ...formData, description: t })}
                            />

                            <View style={styles.formRow}>
                                <View style={{ flex: 1, marginRight: 10 }}>
                                    <Text style={styles.label}>Price (₹) *</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="199"
                                        keyboardType="numeric"
                                        value={formData.price}
                                        onChangeText={t => setFormData({ ...formData, price: t })}
                                    />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.label}>Prep Time</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="20 mins"
                                        value={formData.preparationTime}
                                        onChangeText={t => setFormData({ ...formData, preparationTime: t })}
                                    />
                                </View>
                            </View>

                            <Text style={styles.label}>Category</Text>
                            <View style={styles.categoryGrid}>
                                {categories.map(cat => (
                                    <TouchableOpacity
                                        key={cat}
                                        style={[styles.catBadge, formData.category === cat && styles.catBadgeActive]}
                                        onPress={() => setFormData({ ...formData, category: cat })}
                                    >
                                        <Text style={[styles.catBadgeText, formData.category === cat && styles.catBadgeTextActive]}>{cat}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <View style={styles.switchRow}>
                                <Text style={styles.label}>Vegetarian Item</Text>
                                <Switch
                                    value={formData.isVeg}
                                    onValueChange={v => setFormData({ ...formData, isVeg: v })}
                                    trackColor={{ false: '#E74C3C30', true: '#2ECC7130' }}
                                    thumbColor={formData.isVeg ? '#2ECC71' : '#E74C3C'}
                                />
                            </View>

                            <Text style={styles.label}>Item Image</Text>
                            <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
                                {formData.image ? (
                                    <Image source={{ uri: formData.image }} style={styles.previewImage} />
                                ) : (
                                    <View style={styles.imagePlaceholder}>
                                        <Text style={styles.imagePlaceholderText}>📸 Add Food Photo</Text>
                                    </View>
                                )}
                            </TouchableOpacity>

                            <TextInput
                                style={styles.input}
                                placeholder="Or enter image URL"
                                value={formData.image}
                                onChangeText={t => setFormData({ ...formData, image: t })}
                            />

                            <TouchableOpacity
                                style={[styles.saveBtn, saving && styles.disabledBtn]}
                                onPress={handleSave}
                                disabled={saving}
                            >
                                {saving ? <ActivityIndicator color="#FFF" /> : <Text style={styles.saveBtnText}>Save Item</Text>}
                            </TouchableOpacity>
                            <View style={{ height: 40 }} />
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FA' },
    header: { paddingTop: 50, paddingBottom: 25, paddingHorizontal: 20 },
    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    backBtn: { paddingVertical: 5 },
    backBtnText: { color: '#FFF', fontSize: 14, opacity: 0.8 },
    addBtn: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
    addBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
    headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#FFF' },
    headerSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    listContent: { padding: 15 },
    itemCard: {
        backgroundColor: '#FFF',
        borderRadius: 15,
        padding: 12,
        flexDirection: 'row',
        marginBottom: 12,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    itemImage: { width: 80, height: 80, borderRadius: 12, backgroundColor: '#F0F0F0' },
    itemInfo: { flex: 1, marginLeft: 15 },
    itemHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    itemName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
    vegIndicator: { width: 14, height: 14, borderWidth: 1, padding: 2, alignItems: 'center', justifyContent: 'center' },
    vegDot: { width: 6, height: 6, borderRadius: 3 },
    itemCategory: { fontSize: 12, color: '#666', marginTop: 2 },
    itemPrice: { fontSize: 14, fontWeight: 'bold', color: '#FF7A00', marginTop: 4 },
    itemActions: { flexDirection: 'row', marginTop: 10, gap: 15 },
    actionBtn: { paddingVertical: 5 },
    actionBtnText: { fontSize: 12, fontWeight: '600', color: '#3498DB' },
    availabilityArea: { alignItems: 'center', justifyContent: 'center', paddingLeft: 10 },
    statusText: { fontSize: 9, fontWeight: 'bold', marginTop: 4 },
    empty: { paddingVertical: 100, alignItems: 'center' },
    emptyIcon: { fontSize: 50, marginBottom: 15 },
    emptyText: { fontSize: 16, color: '#999', marginBottom: 20 },
    emptyAddBtn: { backgroundColor: '#FF7A00', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 25 },
    emptyAddBtnText: { color: '#FFF', fontWeight: 'bold' },

    // Modal Styles
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 30, borderTopRightRadius: 30, height: '85%', padding: 20 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#333' },
    closeBtn: { fontSize: 20, color: '#999', padding: 5 },
    modalForm: { flex: 1 },
    label: { fontSize: 14, fontWeight: 'bold', color: '#555', marginBottom: 8 },
    input: { backgroundColor: '#F8F9FA', borderWidth: 1, borderColor: '#EEE', borderRadius: 12, padding: 12, fontSize: 16, marginBottom: 15 },
    textArea: { height: 80, textAlignVertical: 'top' },
    formRow: { flexDirection: 'row' },
    categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 15 },
    catBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 15, backgroundColor: '#F0F0F0', borderWidth: 1, borderColor: '#EEE' },
    catBadgeActive: { backgroundColor: '#FF7A00', borderColor: '#FF7A00' },
    catBadgeText: { fontSize: 12, color: '#666' },
    catBadgeTextActive: { color: '#FFF', fontWeight: 'bold' },
    switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    saveBtn: { backgroundColor: '#FF7A00', paddingVertical: 16, borderRadius: 15, alignItems: 'center', marginTop: 10 },
    saveBtnText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
    disabledBtn: { backgroundColor: '#CCC' },
    imagePicker: {
        width: '100%',
        height: 150,
        backgroundColor: '#F8F9FA',
        borderRadius: 12,
        marginBottom: 10,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#EEE',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
    },
    previewImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    imagePlaceholder: {
        alignItems: 'center',
    },
    imagePlaceholderText: {
        color: '#999',
        fontSize: 14,
        fontWeight: 'bold',
    },
});

export default RestaurantMenu;
