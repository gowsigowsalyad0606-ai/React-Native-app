import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  TextInput,
  ActivityIndicator,
  Modal,
  Image,
  ScrollView,
  RefreshControl,
  Switch,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import api from './src/services/api';

// Check if image picker is available
const getImagePickerModule = () => {
  try {
    const module = require('react-native-image-picker');
    // Check if the module has the required functions
    if (module && typeof module.launchImageLibrary === 'function') {
      return module;
    }
    return null;
  } catch (e) {
    console.log('react-native-image-picker not available:', e);
    return null;
  }
};

type RootStackParamList = {
  AdminDashboard: undefined;
  AdminRestaurants: undefined;
};

interface Restaurant {
  _id: string;
  name: string;
  description: string;
  cuisine: string;
  address: string | {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  } | any;
  phone: string;
  email: string;
  contact?: {
    phone: string;
    email: string;
  };
  image: string;
  rating?: number;
  isActive: boolean;
  createdAt?: string;
}

interface AdminRestaurantsProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AdminRestaurants'>;
}

const AdminRestaurants: React.FC<AdminRestaurantsProps> = ({ navigation }) => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState<Restaurant | null>(null);
  const [saving, setSaving] = useState(false);
  const [selectedImage, setSelectedImage] = useState<any>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    cuisine: '',
    address: '',
    phone: '',
    email: '',
    image: '',
    isActive: true,
  });

  useEffect(() => {
    loadRestaurants();
  }, []);

  const loadRestaurants = async () => {
    try {
      setLoading(true);
      const response = await api.getAdminRestaurants();

      if (response.success && response.data && response.data.length > 0) {
        setRestaurants(response.data);
      } else {
        // Sample restaurants for demo
        setRestaurants([
          {
            _id: '1',
            name: 'Burger Palace',
            description: 'Best burgers in town with premium ingredients',
            cuisine: 'American',
            address: '123 Main Street, New York, NY 10001',
            phone: '+1-555-0101',
            email: 'info@burgerpalace.com',
            image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=600',
            rating: 4.5,
            isActive: true,
          },
          {
            _id: '2',
            name: 'Pizza Paradise',
            description: 'Authentic Italian pizzas baked in wood-fired ovens',
            cuisine: 'Italian',
            address: '456 Oak Avenue, New York, NY 10002',
            phone: '+1-555-0102',
            email: 'hello@pizzaparadise.com',
            image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=600',
            rating: 4.7,
            isActive: true,
          },
          {
            _id: '3',
            name: 'Sushi Master',
            description: 'Fresh sushi and Japanese cuisine',
            cuisine: 'Japanese',
            address: '789 Pine Road, New York, NY 10003',
            phone: '+1-555-0103',
            email: 'order@sushimaster.com',
            image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600',
            rating: 4.8,
            isActive: false,
          },
        ]);
      }
    } catch (error) {
      console.error('Load restaurants error:', error);
      // Set sample data on error
      setRestaurants([
        {
          _id: '1',
          name: 'Sample Restaurant',
          description: 'Sample description',
          cuisine: 'American',
          address: '123 Sample St',
          phone: '+1-555-0100',
          email: 'sample@restaurant.com',
          image: 'https://via.placeholder.com/400x300/FF7A00/FFFFFF?text=Restaurant',
          rating: 4.0,
          isActive: true,
        },
      ]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadRestaurants();
  };

  const pickImage = async () => {
    const ImagePicker = getImagePickerModule();

    if (!ImagePicker) {
      // Fallback: Show alert for URL input
      Alert.alert(
        'Image Picker Not Available',
        'Please enter the image URL in the field below.\n\nTo enable camera/gallery:\n1. Run: npm install react-native-image-picker\n2. Rebuild the app',
        [{ text: 'OK' }]
      );
      return;
    }

    Alert.alert(
      'Select Image',
      'Choose an option',
      [
        {
          text: 'Camera',
          onPress: async () => {
            try {
              const result = await ImagePicker.launchCamera({
                mediaType: 'photo',
                quality: 0.8,
                maxWidth: 1024,
                maxHeight: 1024,
                includeBase64: true,
              });

              if (result.assets && result.assets[0]) {
                const asset = result.assets[0];
                setSelectedImage(asset);
                // For preview, use base64 or uri
                const imageUri = asset.base64
                  ? `data:${asset.type || 'image/jpeg'};base64,${asset.base64}`
                  : asset.uri;
                setFormData({ ...formData, image: imageUri || '' });
              }
            } catch (error) {
              console.error('Camera error:', error);
              Alert.alert('Error', 'Failed to open camera. Please use URL input.');
            }
          },
        },
        {
          text: 'Gallery',
          onPress: async () => {
            try {
              const result = await ImagePicker.launchImageLibrary({
                mediaType: 'photo',
                quality: 0.8,
                maxWidth: 1024,
                maxHeight: 1024,
                includeBase64: true,
              });

              if (result.assets && result.assets[0]) {
                const asset = result.assets[0];
                setSelectedImage(asset);
                // For preview, use base64 or uri
                const imageUri = asset.base64
                  ? `data:${asset.type || 'image/jpeg'};base64,${asset.base64}`
                  : asset.uri;
                setFormData({ ...formData, image: imageUri || '' });
              }
            } catch (error) {
              console.error('Gallery error:', error);
              Alert.alert('Error', 'Failed to open gallery. Please use URL input.');
            }
          },
        },
        {
          text: 'Enter URL',
          onPress: () => {
            // Android doesn't have Alert.prompt, show modal or use TextInput
            Alert.alert('Enter URL', 'Use the URL input field above');
          },
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleSave = async () => {
    if (!(formData.name || '').trim() || !(formData.address || '').trim()) {
      Alert.alert('Error', 'Please fill in all required fields (Name, Address)');
      return;
    }

    setSaving(true);

    try {
      let imageUrl = formData.image;

      // If we have a selected image file, upload it first
      if (selectedImage && selectedImage.uri) {
        // TODO: Upload to server and get URL back
        // For now, we'll use the base64 data URL
        console.log('Image to upload:', selectedImage.fileName);
      }

      const restaurantData = {
        name: (formData.name || '').trim(),
        description: (formData.description || '').trim(),
        cuisine: (formData.cuisine || '').trim(),
        address: (formData.address || '').trim(),
        phone: (formData.phone || '').trim(),
        email: (formData.email || '').trim(),
        image: imageUrl,
        isActive: formData.isActive,
      };

      let response;
      if (editingRestaurant) {
        response = await api.updateAdminRestaurant(editingRestaurant._id, restaurantData);
      } else {
        response = await api.createAdminRestaurant(restaurantData);
      }

      if (response.success) {
        Alert.alert('Success', editingRestaurant ? 'Restaurant updated!' : 'Restaurant created!');
        resetForm();
        loadRestaurants();
      } else {
        // Save locally for demo
        const newRestaurant: Restaurant = {
          _id: editingRestaurant?._id || `${Date.now()}`,
          ...restaurantData,
          rating: editingRestaurant?.rating || 4.0,
        };

        if (editingRestaurant) {
          setRestaurants(restaurants.map(r => r._id === editingRestaurant._id ? newRestaurant : r));
        } else {
          setRestaurants([newRestaurant, ...restaurants]);
        }

        Alert.alert('Success', editingRestaurant ? 'Restaurant updated (offline)!' : 'Restaurant created (offline)!');
        resetForm();
      }
    } catch (error) {
      console.error('Save error:', error);
      Alert.alert('Error', 'Failed to save restaurant');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (restaurant: Restaurant) => {
    Alert.alert(
      'Delete Restaurant',
      `Are you sure you want to delete "${restaurant.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await api.deleteAdminRestaurant(restaurant._id);
              if (response.success) {
                Alert.alert('Success', 'Restaurant deleted');
              }
            } catch (error) {
              console.log('Delete error (working offline)');
            }
            // Remove from local state
            setRestaurants(restaurants.filter(r => r._id !== restaurant._id));
          },
        },
      ]
    );
  };

  const handleToggleStatus = (restaurant: Restaurant) => {
    const updated = { ...restaurant, isActive: !restaurant.isActive };
    setRestaurants(restaurants.map(r => r._id === restaurant._id ? updated : r));

    // Try to update on server
    api.updateAdminRestaurant(restaurant._id, updated).catch(() => {
      console.log('Status updated offline');
    });
  };

  const openEditModal = (restaurant: Restaurant) => {
    setEditingRestaurant(restaurant);
    setFormData({
      name: restaurant.name,
      description: restaurant.description,
      cuisine: restaurant.cuisine,
      address: restaurant.address,
      phone: restaurant.phone,
      email: restaurant.email,
      image: restaurant.image,
      isActive: restaurant.isActive,
    });
    setSelectedImage(null);
    setModalVisible(true);
  };

  const resetForm = () => {
    setModalVisible(false);
    setEditingRestaurant(null);
    setSelectedImage(null);
    setFormData({
      name: '',
      description: '',
      cuisine: '',
      address: '',
      phone: '',
      email: '',
      image: '',
      isActive: true,
    });
  };

  const renderRestaurant = ({ item }: { item: Restaurant }) => (
    <View style={styles.restaurantCard}>
      <Image
        source={{ uri: item.image || 'https://via.placeholder.com/400x200/FF7A00/FFFFFF?text=Restaurant' }}
        style={styles.restaurantImage}
      />

      <View style={styles.cardOverlay}>
        <View style={[styles.statusIndicator, { backgroundColor: item.isActive ? '#2ECC71' : '#E74C3C' }]} />
      </View>

      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            <Text style={styles.restaurantName}>{item.name}</Text>
            {item.rating && (
              <View style={styles.ratingBadge}>
                <Text style={styles.ratingText}>⭐ {item.rating.toFixed(1)}</Text>
              </View>
            )}
          </View>
          <View style={styles.cuisineBadge}>
            <Text style={styles.cuisineText}>{typeof item.cuisine === 'string' ? item.cuisine : (item.cuisine || 'General')}</Text>
          </View>
        </View>

        <Text style={styles.description} numberOfLines={2}>{item.description}</Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>📍</Text>
          <Text style={styles.infoText} numberOfLines={1}>
            {typeof item.address === 'string' ? item.address : `${item.address?.street}, ${item.address?.city}`}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>📞</Text>
          <Text style={styles.infoText}>
            {typeof item.phone === 'string' ? item.phone : (item.contact?.phone || 'N/A')}
          </Text>
        </View>

        <View style={styles.cardActions}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.editBtn]}
            onPress={() => openEditModal(item)}
          >
            <Text style={styles.actionBtnText}>✏️ Edit</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, item.isActive ? styles.deactivateBtn : styles.activateBtn]}
            onPress={() => handleToggleStatus(item)}
          >
            <Text style={styles.actionBtnText}>
              {item.isActive ? '🔴 Deactivate' : '🟢 Activate'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.deleteBtn]}
            onPress={() => handleDelete(item)}
          >
            <Text style={styles.actionBtnText}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF7A00" />
        <Text style={styles.loadingText}>Loading restaurants...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#F39C12', '#E67E22']} style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Restaurants</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => {
            resetForm();
            setModalVisible(true);
          }}
        >
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </LinearGradient>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{restaurants.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: '#2ECC71' }]}>
            {restaurants.filter(r => r.isActive).length}
          </Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: '#E74C3C' }]}>
            {restaurants.filter(r => !r.isActive).length}
          </Text>
          <Text style={styles.statLabel}>Inactive</Text>
        </View>
      </View>

      {/* Restaurant List */}
      <FlatList
        data={restaurants}
        renderItem={renderRestaurant}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={['#F39C12']} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🍽️</Text>
            <Text style={styles.emptyTitle}>No Restaurants</Text>
            <Text style={styles.emptySubtitle}>Add your first restaurant to get started</Text>
          </View>
        }
      />

      {/* Add/Edit Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingRestaurant ? 'Edit Restaurant' : 'Add Restaurant'}
              </Text>
              <TouchableOpacity onPress={resetForm}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {/* Image Picker */}
              <View style={styles.imagePickerContainer}>
                <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
                  {formData.image ? (
                    <Image source={{ uri: formData.image }} style={styles.previewImage} />
                  ) : (
                    <View style={styles.imagePlaceholder}>
                      <Text style={styles.imagePlaceholderIcon}>📷</Text>
                      <Text style={styles.imagePlaceholderText}>Tap to add image</Text>
                    </View>
                  )}
                </TouchableOpacity>

                {/* URL Input Fallback */}
                <TextInput
                  style={styles.urlInput}
                  value={formData.image}
                  onChangeText={(text) => setFormData({ ...formData, image: text })}
                  placeholder="Or paste image URL here"
                  placeholderTextColor="#999"
                />
              </View>

              {/* Form Fields */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Restaurant Name *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.name}
                  onChangeText={(text) => setFormData({ ...formData, name: text })}
                  placeholder="Enter restaurant name"
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Cuisine Type *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.cuisine}
                  onChangeText={(text) => setFormData({ ...formData, cuisine: text })}
                  placeholder="e.g., Italian, Mexican, Chinese"
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Description</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.description}
                  onChangeText={(text) => setFormData({ ...formData, description: text })}
                  placeholder="Brief description of the restaurant"
                  placeholderTextColor="#999"
                  multiline
                  numberOfLines={3}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Address *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.address}
                  onChangeText={(text) => setFormData({ ...formData, address: text })}
                  placeholder="Full address"
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.label}>Phone</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.phone}
                    onChangeText={(text) => setFormData({ ...formData, phone: text })}
                    placeholder="+1-555-0100"
                    placeholderTextColor="#999"
                    keyboardType="phone-pad"
                  />
                </View>
                <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
                  <Text style={styles.label}>Email</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.email}
                    onChangeText={(text) => setFormData({ ...formData, email: text })}
                    placeholder="email@restaurant.com"
                    placeholderTextColor="#999"
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
              </View>

              <View style={styles.switchRow}>
                <Text style={styles.label}>Active Status</Text>
                <Switch
                  value={formData.isActive}
                  onValueChange={(value) => setFormData({ ...formData, isActive: value })}
                  trackColor={{ false: '#E0E0E0', true: '#2ECC71' }}
                  thumbColor={formData.isActive ? '#FFF' : '#FFF'}
                />
              </View>
            </ScrollView>

            {/* Modal Actions */}
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={resetForm}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Text style={styles.saveBtnText}>
                    {editingRestaurant ? 'Update' : 'Create'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F6FA' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 16, color: '#666' },

  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backBtn: { padding: 8 },
  backBtnText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFF' },
  addBtn: { backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  addBtnText: { color: '#FFF', fontSize: 14, fontWeight: '600' },

  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    padding: 16,
    marginHorizontal: 16,
    marginTop: -10,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statNumber: { fontSize: 28, fontWeight: 'bold', color: '#333' },
  statLabel: { fontSize: 12, color: '#666', marginTop: 4 },

  listContainer: { padding: 16 },
  restaurantCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  restaurantImage: { width: '100%', height: 160, backgroundColor: '#EEE' },
  cardOverlay: { position: 'absolute', top: 12, right: 12 },
  statusIndicator: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: '#FFF' },
  cardContent: { padding: 16 },
  cardHeader: { marginBottom: 8 },
  cardTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  restaurantName: { fontSize: 20, fontWeight: 'bold', color: '#333', flex: 1 },
  ratingBadge: { backgroundColor: '#FEF9E7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  ratingText: { fontSize: 12, fontWeight: '600', color: '#F39C12' },
  cuisineBadge: { backgroundColor: '#E8F6F3', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, alignSelf: 'flex-start', marginTop: 6 },
  cuisineText: { fontSize: 12, color: '#1ABC9C', fontWeight: '600' },
  description: { fontSize: 14, color: '#666', lineHeight: 20, marginBottom: 10 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  infoIcon: { fontSize: 14, marginRight: 8 },
  infoText: { fontSize: 13, color: '#888', flex: 1 },

  cardActions: { flexDirection: 'row', marginTop: 12, gap: 8 },
  actionBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  editBtn: { backgroundColor: '#3498DB' },
  activateBtn: { backgroundColor: '#2ECC71' },
  deactivateBtn: { backgroundColor: '#F39C12' },
  deleteBtn: { backgroundColor: '#E74C3C', flex: 0.4 },
  actionBtnText: { color: '#FFF', fontSize: 13, fontWeight: '600' },

  emptyContainer: { alignItems: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 60, marginBottom: 16 },
  emptyTitle: { fontSize: 22, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  emptySubtitle: { fontSize: 16, color: '#666' },

  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  modalClose: { fontSize: 24, color: '#999' },
  modalBody: { padding: 20 },

  imagePickerContainer: { marginBottom: 20 },
  imagePicker: { width: '100%', height: 180, borderRadius: 16, overflow: 'hidden', backgroundColor: '#F5F5F5', borderWidth: 2, borderColor: '#E0E0E0', borderStyle: 'dashed' },
  previewImage: { width: '100%', height: '100%' },
  imagePlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  imagePlaceholderIcon: { fontSize: 40, marginBottom: 8 },
  imagePlaceholderText: { fontSize: 14, color: '#999' },
  urlInput: { marginTop: 10, borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 10, padding: 12, fontSize: 13, backgroundColor: '#FAFAFA', color: '#333' },

  formGroup: { marginBottom: 16 },
  formRow: { flexDirection: 'row' },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 12, padding: 14, fontSize: 16, backgroundColor: '#FAFAFA', color: '#333' },
  textArea: { height: 80, textAlignVertical: 'top' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },

  modalActions: { flexDirection: 'row', padding: 20, borderTopWidth: 1, borderTopColor: '#F0F0F0', gap: 12 },
  cancelBtn: { flex: 1, backgroundColor: '#F0F0F0', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  cancelBtnText: { fontSize: 16, fontWeight: '600', color: '#666' },
  saveBtn: { flex: 2, backgroundColor: '#F39C12', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  saveBtnDisabled: { opacity: 0.7 },
  saveBtnText: { fontSize: 16, fontWeight: 'bold', color: '#FFF' },
});

export default AdminRestaurants;
