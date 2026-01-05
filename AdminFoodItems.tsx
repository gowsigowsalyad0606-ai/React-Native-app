import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  TextInput,
  ActivityIndicator,
  Modal,
  Image,
  FlatList,
  RefreshControl,
  Platform,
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
  AdminFoodItems: undefined;
};

interface FoodItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  category: string;
  image: string;
  available?: boolean;
  isAvailable?: boolean; // Backend uses isAvailable, frontend uses available
  restaurantId: string;
  restaurantName?: string;
  preparationTime?: string;
  isVeg?: boolean;
  isBestseller?: boolean;
}

interface AdminFoodItemsProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AdminFoodItems'>;
}

const AdminFoodItems: React.FC<AdminFoodItemsProps> = ({ navigation }) => {
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<FoodItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [saving, setSaving] = useState(false);
  const [selectedImage, setSelectedImage] = useState<any>(null);
  const [restaurants, setRestaurants] = useState<{ _id: string; name: string }[]>([]);
  const [restaurantPickerVisible, setRestaurantPickerVisible] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    discountPrice: '',
    category: '',
    image: '',
    available: true,
    restaurantId: '',
    preparationTime: '',
    isVeg: false,
    isBestseller: false,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const response = await api.getAdminFoodItems();

      // Also fetch restaurants for the dropdown
      const restaurantsRes = await api.getAdminRestaurants();
      if (restaurantsRes.success && restaurantsRes.data?.length > 0) {
        const rList = Array.isArray(restaurantsRes.data) ? restaurantsRes.data : [];
        setRestaurants(rList.map((r: any) => ({ _id: r._id, name: r.name })));
      }

      if (response.success && response.data) {
        // Always use real data from the database
        const items = Array.isArray(response.data) ? response.data : [];
        setFoodItems(items);
      } else {
        // No mock fallback - show empty list
        setFoodItems([]);
      }
    } catch (error) {
      console.error('Load data error:', error);
      // Show empty on error, not mock data
      setFoodItems([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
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
      'Choose how to add an image',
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
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.price || !formData.category.trim()) {
      Alert.alert('Error', 'Please fill in all required fields (Name, Price, Category)');
      return;
    }

    if (!formData.restaurantId) {
      Alert.alert('Error', 'Please select a restaurant');
      return;
    }

    setSaving(true);

    try {
      const itemData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        discountPrice: formData.discountPrice ? parseFloat(formData.discountPrice) : undefined,
        category: formData.category.trim(),
        image: formData.image || 'https://via.placeholder.com/400x300/2ECC71/FFFFFF?text=Food',
        available: formData.available,
        restaurantId: formData.restaurantId, // Use the selected restaurant ID
      };

      let response;
      if (editingItem) {
        response = await api.updateAdminFoodItem(editingItem._id, itemData);
      } else {
        response = await api.createAdminFoodItem(itemData);
      }

      if (response.success) {
        Alert.alert('Success', editingItem ? 'Item updated!' : 'Item created!');
        resetForm();
        loadData();
      } else {
        // Save locally for demo
        const newItem: FoodItem = {
          _id: editingItem?._id || `${Date.now()}`,
          ...itemData,
          preparationTime: formData.preparationTime || '15-20 min',
          isVeg: formData.isVeg,
          isBestseller: formData.isBestseller,
        };

        if (editingItem) {
          setFoodItems(foodItems.map(item => item._id === editingItem._id ? newItem : item));
        } else {
          setFoodItems([newItem, ...foodItems]);
        }

        Alert.alert('Success', editingItem ? 'Item updated (offline)!' : 'Item created (offline)!');
        resetForm();
      }
    } catch (error) {
      console.error('Save error:', error);
      // Save locally on error
      const newItem: FoodItem = {
        _id: editingItem?._id || `${Date.now()}`,
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        discountPrice: formData.discountPrice ? parseFloat(formData.discountPrice) : undefined,
        category: formData.category.trim(),
        image: formData.image || 'https://via.placeholder.com/400x300/2ECC71/FFFFFF?text=Food',
        available: formData.available,
        restaurantId: '1',
        preparationTime: formData.preparationTime || '15-20 min',
        isVeg: formData.isVeg,
        isBestseller: formData.isBestseller,
      };

      if (editingItem) {
        setFoodItems(foodItems.map(item => item._id === editingItem._id ? newItem : item));
      } else {
        setFoodItems([newItem, ...foodItems]);
      }
      resetForm();
      Alert.alert('Success', 'Item saved (offline)');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (item: FoodItem) => {
    Alert.alert(
      'Delete Item',
      `Are you sure you want to delete "${item.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.deleteAdminFoodItem(item._id);
            } catch (error) {
              console.log('Delete API error (working offline)');
            }
            setFoodItems(foodItems.filter(i => i._id !== item._id));
            Alert.alert('Deleted', 'Item removed successfully');
          },
        },
      ]
    );
  };

  const handleToggleAvailability = (item: FoodItem) => {
    const updated = { ...item, available: !item.available };
    setFoodItems(foodItems.map(i => i._id === item._id ? updated : i));

    api.toggleFoodItemAvailability(item._id).catch(() => {
      console.log('Toggle API error (working offline)');
    });
  };

  const openEditModal = (item: FoodItem) => {
    setEditingItem(item);
    // Handle restaurantId which can be a string or a populated object {_id, name}
    let restaurantIdValue = '';
    if (item.restaurantId) {
      if (typeof item.restaurantId === 'object' && (item.restaurantId as any)._id) {
        restaurantIdValue = (item.restaurantId as any)._id;
      } else if (typeof item.restaurantId === 'string') {
        restaurantIdValue = item.restaurantId;
      }
    }

    setFormData({
      name: item.name,
      description: item.description,
      price: item.price.toString(),
      discountPrice: item.discountPrice?.toString() || '',
      category: item.category,
      image: item.image,
      available: item.isAvailable ?? item.available ?? true,
      restaurantId: restaurantIdValue,
      preparationTime: item.preparationTime || '',
      isVeg: item.isVeg || false,
      isBestseller: item.isBestseller || false,
    });
    setSelectedImage(null);
    setModalVisible(true);
  };

  const resetForm = () => {
    setModalVisible(false);
    setEditingItem(null);
    setSelectedImage(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      discountPrice: '',
      category: '',
      image: '',
      available: true,
      restaurantId: '',
      preparationTime: '',
      isVeg: false,
      isBestseller: false,
    });
  };

  // Filter items
  const filteredItems = foodItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const uniqueCategories = ['All', ...new Set(foodItems.map(item => item.category))];

  const renderFoodItem = ({ item }: { item: FoodItem }) => (
    <View style={styles.itemCard}>
      <Image
        source={{ uri: item.image || 'https://via.placeholder.com/400x200/2ECC71/FFFFFF?text=Food' }}
        style={styles.itemImage}
      />

      {/* Badges Overlay */}
      <View style={styles.badgesOverlay}>
        {item.isBestseller && (
          <View style={styles.bestsellerTag}>
            <Text style={styles.bestsellerTagText}>⭐ Bestseller</Text>
          </View>
        )}
        <View style={[styles.availabilityTag, { backgroundColor: (item.isAvailable ?? item.available) ? '#2ECC71' : '#E74C3C' }]}>
          <Text style={styles.availabilityTagText}>{(item.isAvailable ?? item.available) ? 'Available' : 'Unavailable'}</Text>
        </View>
      </View>

      <View style={styles.itemContent}>
        <View style={styles.itemHeader}>
          <View style={styles.itemTitleRow}>
            <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
            {item.isVeg !== undefined && (
              <View style={[styles.vegIndicator, item.isVeg ? styles.vegGreen : styles.nonVegRed]}>
                <View style={[styles.vegDot, item.isVeg ? styles.dotGreen : styles.dotRed]} />
              </View>
            )}
          </View>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{item.category}</Text>
          </View>
        </View>

        <Text style={styles.itemDescription} numberOfLines={2}>{item.description}</Text>

        <View style={styles.itemFooter}>
          <View style={styles.priceContainer}>
            {item.discountPrice ? (
              <>
                <Text style={styles.discountedPrice}>₹{item.discountPrice.toFixed(2)}</Text>
                <Text style={styles.originalPrice}>₹{item.price.toFixed(2)}</Text>
              </>
            ) : (
              <Text style={styles.itemPrice}>₹{item.price.toFixed(2)}</Text>
            )}
          </View>
          {item.preparationTime && (
            <Text style={styles.prepTime}>🕒 {item.preparationTime}</Text>
          )}
        </View>

        {item.restaurantName && (
          <Text style={styles.restaurantLabel}>🏪 {item.restaurantName}</Text>
        )}
      </View>

      <View style={styles.itemActions}>
        <TouchableOpacity style={[styles.actionBtn, styles.editBtn]} onPress={() => openEditModal(item)}>
          <Text style={styles.actionBtnText}>✏️ Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, (item.isAvailable ?? item.available) ? styles.disableBtn : styles.enableBtn]}
          onPress={() => handleToggleAvailability(item)}
        >
          <Text style={styles.actionBtnText}>{(item.isAvailable ?? item.available) ? '🔒' : '🔓'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, styles.deleteBtn]} onPress={() => handleDelete(item)}>
          <Text style={styles.actionBtnText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2ECC71" />
        <Text style={styles.loadingText}>Loading food items...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#2ECC71', '#27AE60']} style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Food Items</Text>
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

      {/* Search & Filter */}
      <View style={styles.searchSection}>
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search food items..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.clearSearch}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
          {uniqueCategories.map(cat => (
            <TouchableOpacity
              key={cat}
              style={[styles.categoryChip, selectedCategory === cat && styles.categoryChipActive]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[styles.categoryChipText, selectedCategory === cat && styles.categoryChipTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{foodItems.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: '#2ECC71' }]}>
            {foodItems.filter(i => i.available).length}
          </Text>
          <Text style={styles.statLabel}>Available</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: '#F39C12' }]}>
            {foodItems.filter(i => i.isBestseller).length}
          </Text>
          <Text style={styles.statLabel}>Bestsellers</Text>
        </View>
      </View>

      {/* Food Items List */}
      <FlatList
        data={filteredItems}
        renderItem={renderFoodItem}
        keyExtractor={item => item._id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); loadData(); }}
            colors={['#2ECC71']}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>🍽️</Text>
            <Text style={styles.emptyTitle}>No Food Items</Text>
            <Text style={styles.emptySubtitle}>Add your first item to get started</Text>
            <TouchableOpacity
              style={styles.addFirstBtn}
              onPress={() => {
                resetForm();
                setModalVisible(true);
              }}
            >
              <Text style={styles.addFirstBtnText}>+ Add Food Item</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Add/Edit Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingItem ? 'Edit Food Item' : 'Add Food Item'}
              </Text>
              <TouchableOpacity onPress={resetForm}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {/* Image Picker */}
              <View style={styles.imageSection}>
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
                  style={styles.imageUrlInput}
                  value={formData.image}
                  onChangeText={(text) => setFormData({ ...formData, image: text })}
                  placeholder="Or paste image URL here"
                  placeholderTextColor="#999"
                />
              </View>

              {/* Form Fields */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Name *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.name}
                  onChangeText={(text) => setFormData({ ...formData, name: text })}
                  placeholder="Enter food item name"
                  placeholderTextColor="#999"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Description</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.description}
                  onChangeText={(text) => setFormData({ ...formData, description: text })}
                  placeholder="Describe the item"
                  placeholderTextColor="#999"
                  multiline
                  numberOfLines={3}
                />
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.label}>Price *</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.price}
                    onChangeText={(text) => setFormData({ ...formData, price: text })}
                    placeholder="0.00"
                    placeholderTextColor="#999"
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
                  <Text style={styles.label}>Discount Price</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.discountPrice}
                    onChangeText={(text) => setFormData({ ...formData, discountPrice: text })}
                    placeholder="0.00"
                    placeholderTextColor="#999"
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.label}>Category *</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.category}
                    onChangeText={(text) => setFormData({ ...formData, category: text })}
                    placeholder="e.g., Burgers"
                    placeholderTextColor="#999"
                  />
                </View>
                <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
                  <Text style={styles.label}>Prep Time</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.preparationTime}
                    onChangeText={(text) => setFormData({ ...formData, preparationTime: text })}
                    placeholder="15-20 min"
                    placeholderTextColor="#999"
                  />
                </View>
              </View>

              {/* Restaurant Selection */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Restaurant *</Text>
                <TouchableOpacity
                  style={[styles.input, { justifyContent: 'center' }]}
                  onPress={() => setRestaurantPickerVisible(true)}
                >
                  <Text style={{ color: formData.restaurantId ? '#333' : '#999' }}>
                    {restaurants.find(r => r._id === formData.restaurantId)?.name || 'Select a restaurant...'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Restaurant Picker Modal */}
              <Modal visible={restaurantPickerVisible} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                  <View style={[styles.modalContent, { maxHeight: '60%' }]}>
                    <View style={styles.modalHeader}>
                      <Text style={styles.modalTitle}>Select Restaurant</Text>
                      <TouchableOpacity onPress={() => setRestaurantPickerVisible(false)}>
                        <Text style={styles.modalClose}>✕</Text>
                      </TouchableOpacity>
                    </View>
                    <FlatList
                      data={restaurants}
                      keyExtractor={(item) => item._id}
                      renderItem={({ item }) => (
                        <TouchableOpacity
                          style={{ padding: 15, borderBottomWidth: 1, borderBottomColor: '#eee' }}
                          onPress={() => {
                            setFormData({ ...formData, restaurantId: item._id });
                            setRestaurantPickerVisible(false);
                          }}
                        >
                          <Text style={{ fontSize: 16, color: '#333' }}>{item.name}</Text>
                        </TouchableOpacity>
                      )}
                      ListEmptyComponent={
                        <View style={{ padding: 20, alignItems: 'center' }}>
                          <Text style={{ color: '#999' }}>No restaurants found. Add a restaurant first.</Text>
                        </View>
                      }
                    />
                  </View>
                </View>
              </Modal>

              {/* Toggle Buttons */}
              <View style={styles.toggleSection}>
                <TouchableOpacity
                  style={[styles.toggleBtn, formData.available && styles.toggleBtnActive]}
                  onPress={() => setFormData({ ...formData, available: !formData.available })}
                >
                  <Text style={[styles.toggleBtnText, formData.available && styles.toggleBtnTextActive]}>
                    ✓ Available
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.toggleBtn, formData.isVeg && styles.toggleBtnVegActive]}
                  onPress={() => setFormData({ ...formData, isVeg: !formData.isVeg })}
                >
                  <Text style={[styles.toggleBtnText, formData.isVeg && styles.toggleBtnTextActive]}>
                    🌱 Vegetarian
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.toggleBtn, formData.isBestseller && styles.toggleBtnBestActive]}
                  onPress={() => setFormData({ ...formData, isBestseller: !formData.isBestseller })}
                >
                  <Text style={[styles.toggleBtnText, formData.isBestseller && styles.toggleBtnTextActive]}>
                    ⭐ Bestseller
                  </Text>
                </TouchableOpacity>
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
                    {editingItem ? 'Update' : 'Create'}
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

  searchSection: { backgroundColor: '#FFF', padding: 16, borderBottomWidth: 1, borderBottomColor: '#E0E0E0' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F5F5', borderRadius: 12, paddingHorizontal: 12 },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 16, color: '#333' },
  clearSearch: { fontSize: 18, color: '#999', padding: 4 },
  categoryScroll: { marginTop: 12 },
  categoryChip: { backgroundColor: '#F0F0F0', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 8 },
  categoryChipActive: { backgroundColor: '#2ECC71' },
  categoryChipText: { fontSize: 14, color: '#666' },
  categoryChipTextActive: { color: '#FFF', fontWeight: '600' },

  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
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

  listContainer: { padding: 16, paddingTop: 8 },
  itemCard: {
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
  itemImage: { width: '100%', height: 150, backgroundColor: '#EEE' },
  badgesOverlay: { position: 'absolute', top: 10, left: 10, right: 10, flexDirection: 'row', justifyContent: 'space-between' },
  bestsellerTag: { backgroundColor: '#F39C12', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  bestsellerTagText: { color: '#FFF', fontSize: 11, fontWeight: 'bold' },
  availabilityTag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  availabilityTagText: { color: '#FFF', fontSize: 11, fontWeight: '600' },

  itemContent: { padding: 14 },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  itemTitleRow: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  itemName: { fontSize: 18, fontWeight: 'bold', color: '#333', flex: 1 },
  vegIndicator: { width: 16, height: 16, borderWidth: 2, borderRadius: 3, justifyContent: 'center', alignItems: 'center', marginLeft: 8 },
  vegGreen: { borderColor: '#2ECC71' },
  nonVegRed: { borderColor: '#E74C3C' },
  vegDot: { width: 8, height: 8, borderRadius: 4 },
  dotGreen: { backgroundColor: '#2ECC71' },
  dotRed: { backgroundColor: '#E74C3C' },
  categoryBadge: { backgroundColor: '#E8F6F3', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  categoryBadgeText: { fontSize: 11, color: '#1ABC9C', fontWeight: '600' },
  itemDescription: { fontSize: 13, color: '#666', lineHeight: 18, marginBottom: 10 },
  itemFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  priceContainer: { flexDirection: 'row', alignItems: 'center' },
  itemPrice: { fontSize: 18, fontWeight: 'bold', color: '#2ECC71' },
  discountedPrice: { fontSize: 18, fontWeight: 'bold', color: '#2ECC71' },
  originalPrice: { fontSize: 14, color: '#999', textDecorationLine: 'line-through', marginLeft: 8 },
  prepTime: { fontSize: 12, color: '#666' },
  restaurantLabel: { fontSize: 12, color: '#999', marginTop: 6 },

  itemActions: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  actionBtn: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  editBtn: { backgroundColor: '#3498DB15' },
  disableBtn: { backgroundColor: '#F39C1215' },
  enableBtn: { backgroundColor: '#2ECC7115' },
  deleteBtn: { backgroundColor: '#E74C3C15' },
  actionBtnText: { fontSize: 14 },

  emptyContainer: { alignItems: 'center', paddingVertical: 60 },
  emptyEmoji: { fontSize: 60, marginBottom: 16 },
  emptyTitle: { fontSize: 22, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  emptySubtitle: { fontSize: 16, color: '#666', marginBottom: 20 },
  addFirstBtn: { backgroundColor: '#2ECC71', paddingHorizontal: 24, paddingVertical: 14, borderRadius: 25 },
  addFirstBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  modalClose: { fontSize: 24, color: '#999' },
  modalBody: { padding: 20 },

  imageSection: { marginBottom: 20 },
  imagePicker: { width: '100%', height: 160, borderRadius: 16, overflow: 'hidden', backgroundColor: '#F5F5F5', borderWidth: 2, borderColor: '#E0E0E0', borderStyle: 'dashed' },
  previewImage: { width: '100%', height: '100%' },
  imagePlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  imagePlaceholderIcon: { fontSize: 36, marginBottom: 8 },
  imagePlaceholderText: { fontSize: 14, color: '#999' },
  imageUrlInput: { marginTop: 10, borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 10, padding: 12, fontSize: 13, backgroundColor: '#FAFAFA', color: '#333' },

  formGroup: { marginBottom: 16 },
  formRow: { flexDirection: 'row' },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 12, padding: 14, fontSize: 16, backgroundColor: '#FAFAFA', color: '#333' },
  textArea: { height: 80, textAlignVertical: 'top' },

  toggleSection: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  toggleBtn: { backgroundColor: '#F0F0F0', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20 },
  toggleBtnActive: { backgroundColor: '#2ECC71' },
  toggleBtnVegActive: { backgroundColor: '#27AE60' },
  toggleBtnBestActive: { backgroundColor: '#F39C12' },
  toggleBtnText: { fontSize: 14, color: '#666' },
  toggleBtnTextActive: { color: '#FFF', fontWeight: '600' },

  modalActions: { flexDirection: 'row', padding: 20, borderTopWidth: 1, borderTopColor: '#F0F0F0', gap: 12 },
  cancelBtn: { flex: 1, backgroundColor: '#F0F0F0', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  cancelBtnText: { fontSize: 16, fontWeight: '600', color: '#666' },
  saveBtn: { flex: 2, backgroundColor: '#2ECC71', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  saveBtnDisabled: { opacity: 0.7 },
  saveBtnText: { fontSize: 16, fontWeight: 'bold', color: '#FFF' },
});

export default AdminFoodItems;
