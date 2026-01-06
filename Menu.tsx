import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Modal,
  Animated,
  ScrollView,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import api from './src/services/api';
import { useCart } from './CartContext';
import { ReviewsList } from './ReviewModal';

const { width } = Dimensions.get('window');

type RootStackParamList = {
  Menu: { restaurantId: string; restaurantName: string };
  Cart: undefined;
};

interface MenuProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Menu'>;
  route: RouteProp<RootStackParamList, 'Menu'>;
}

interface MenuItem {
  _id: string;
  id?: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  image: string;
  category: string;
  isVeg: boolean;
  available: boolean;
  preparationTime: string;
  isBestseller?: boolean;
  rating?: number;
}

const Menu: React.FC<MenuProps> = ({ navigation, route }) => {
  const { restaurantId, restaurantName } = route.params;
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [addingToCart, setAddingToCart] = useState<string | null>(null);
  const [restaurant, setRestaurant] = useState<any>(null);

  const { addToCart, isItemInCart, getItemQuantity, cartItemCount } = useCart();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    fetchMenuItems();
  }, [restaurantId]);

  const fetchMenuItems = async () => {
    try {
      // Fetch menu items and restaurant details in parallel
      const [menuResponse, restaurantResponse] = await Promise.all([
        api.getMenuItems(restaurantId),
        api.getRestaurant(restaurantId)
      ]);

      // Handle menu items
      if (menuResponse.success && menuResponse.data) {
        const items = Array.isArray(menuResponse.data) ? menuResponse.data : [];
        const mappedItems = items.map((item: any) => ({
          ...item,
          available: item.isAvailable ?? item.available ?? true,
        }));
        setMenuItems(mappedItems);
      } else {
        setMenuItems([]);
      }

      // Handle restaurant details
      if (restaurantResponse.success && restaurantResponse.data) {
        setRestaurant(restaurantResponse.data);
      }
    } catch (error) {
      console.error('Fetch menu error:', error);
      setMenuItems([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchMenuItems();
  };

  const handleAddToCart = (item: MenuItem) => {
    setAddingToCart(item._id);

    // Animate button
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // Prepare item for cart - use consistent format
    const cartItem = {
      _id: item._id,
      menuItemId: item._id, // Use _id as menuItemId
      name: item.name,
      price: item.discountPrice || item.price,
      image: item.image,
      description: item.description,
      category: item.category,
      available: item.available,
    };

    addToCart(cartItem, restaurantId, restaurantName);

    setTimeout(() => {
      setAddingToCart(null);
      Alert.alert(
        'Added to Cart! 🎉',
        `${item.name} has been added to your cart.`,
        [
          { text: 'Continue Shopping', style: 'cancel' },
          { text: 'View Cart', onPress: () => navigation.navigate('Cart') },
        ]
      );
    }, 300);
  };

  const openItemModal = (item: MenuItem) => {
    setSelectedItem(item);
    setModalVisible(true);
  };

  // Get unique categories
  const categories = ['All', ...new Set(menuItems.map((item) => item.category))];

  // Filter items by category
  const filteredItems = selectedCategory === 'All'
    ? menuItems
    : menuItems.filter((item) => item.category === selectedCategory);

  const renderCategoryTab = (category: string) => {
    const isSelected = selectedCategory === category;
    return (
      <TouchableOpacity
        key={category}
        style={[styles.categoryTab, isSelected && styles.categoryTabActive]}
        onPress={() => setSelectedCategory(category)}
        activeOpacity={0.7}
      >
        <Text style={[styles.categoryTabText, isSelected && styles.categoryTabTextActive]}>
          {category}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderMenuItem = ({ item }: { item: MenuItem }) => {
    const inCart = isItemInCart(item._id);
    const quantity = getItemQuantity(item._id);
    const isAdding = addingToCart === item._id;

    return (
      <TouchableOpacity
        style={styles.menuCard}
        onPress={() => openItemModal(item)}
        activeOpacity={0.95}
      >
        <View style={styles.cardContent}>
          {/* Item Info */}
          <View style={styles.itemInfo}>
            <View style={styles.itemHeader}>
              {/* Veg/Non-veg Indicator */}
              <View style={[styles.vegIndicator, item.isVeg ? styles.vegGreen : styles.nonVegRed]}>
                <View style={[styles.vegDot, item.isVeg ? styles.dotGreen : styles.dotRed]} />
              </View>

              {/* Bestseller Badge */}
              {item.isBestseller && (
                <View style={styles.bestsellerBadge}>
                  <Text style={styles.bestsellerText}>⭐ Bestseller</Text>
                </View>
              )}
            </View>

            <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
            <Text style={styles.itemDescription} numberOfLines={2}>{item.description}</Text>

            {/* Rating & Time */}
            <View style={styles.itemMeta}>
              {item.rating && (
                <View style={styles.ratingContainer}>
                  <Text style={styles.ratingText}>⭐ {(item.rating || 0).toFixed(1)}</Text>
                </View>
              )}
              <Text style={styles.prepTime}>🕒 {item.preparationTime}</Text>
            </View>

            {/* Price & Add Button */}
            <View style={styles.priceRow}>
              <View style={styles.priceContainer}>
                <Text style={styles.itemPrice}>
                  ₹{((item.discountPrice || item.price) || 0).toFixed(2)}
                </Text>
                {item.discountPrice && (
                  <Text style={styles.originalPrice}>₹{(item.price || 0).toFixed(2)}</Text>
                )}
              </View>

              <TouchableOpacity
                style={[
                  styles.addButton,
                  inCart && styles.addButtonInCart,
                  !item.available && styles.addButtonDisabled,
                ]}
                onPress={() => item.available && handleAddToCart(item)}
                disabled={!item.available || isAdding}
                activeOpacity={0.8}
              >
                {isAdding ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : inCart ? (
                  <Text style={styles.addButtonText}>In Cart ({quantity})</Text>
                ) : (
                  <Text style={styles.addButtonText}>
                    {item.available ? 'ADD +' : 'Unavailable'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Item Image */}
          <View style={styles.imageContainer}>
            <Image source={{ uri: item.image }} style={styles.itemImage} />
            {item.discountPrice && (
              <View style={styles.discountBadge}>
                <Text style={styles.discountText}>
                  {Math.round(((item.price - item.discountPrice) / item.price) * 100)}% OFF
                </Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF7A00" />
        <Text style={styles.loadingText}>Loading menu...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Category Tabs */}
      <View style={styles.categoryContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {categories.map(renderCategoryTab)}
        </ScrollView>
      </View>

      {/* Results Count */}
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsCount}>
          {filteredItems.length} item{filteredItems.length !== 1 ? 's' : ''}
        </Text>
        <TouchableOpacity
          style={styles.cartBadge}
          onPress={() => navigation.navigate('Cart')}
        >
          <Text style={styles.cartBadgeIcon}>🛒</Text>
          {cartItemCount > 0 && (
            <View style={styles.cartCount}>
              <Text style={styles.cartCountText}>{cartItemCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Menu Items List */}
      <FlatList
        data={filteredItems}
        renderItem={renderMenuItem}
        keyExtractor={(item) => item._id || item.id || Math.random().toString()}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#FF7A00']}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>🍽️</Text>
            <Text style={styles.emptyText}>No items in this category</Text>
          </View>
        }
        ListFooterComponent={
          restaurant && (
            <View style={styles.reviewsWrapper}>
              <ReviewsList
                restaurantId={restaurantId}
                rating={restaurant.rating || 0}
                reviewCount={restaurant.reviewCount || 0}
              />
            </View>
          )
        }
      />

      {/* Floating Cart Button */}
      {cartItemCount > 0 && (
        <TouchableOpacity
          style={styles.floatingCartButton}
          onPress={() => navigation.navigate('Cart')}
        >
          <LinearGradient
            colors={['#2ECC71', '#27AE60']}
            style={styles.floatingCartGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.floatingCartText}>View Cart</Text>
            <View style={styles.floatingCartBadge}>
              <Text style={styles.floatingCartBadgeText}>{cartItemCount}</Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      )}

      {/* Item Detail Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedItem && (
              <>
                <Image source={{ uri: selectedItem.image }} style={styles.modalImage} />
                <TouchableOpacity
                  style={styles.modalClose}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.modalCloseText}>✕</Text>
                </TouchableOpacity>

                <View style={styles.modalBody}>
                  <View style={styles.modalHeader}>
                    <View style={[styles.vegIndicator, selectedItem.isVeg ? styles.vegGreen : styles.nonVegRed]}>
                      <View style={[styles.vegDot, selectedItem.isVeg ? styles.dotGreen : styles.dotRed]} />
                    </View>
                    {selectedItem.isBestseller && (
                      <View style={styles.bestsellerBadge}>
                        <Text style={styles.bestsellerText}>⭐ Bestseller</Text>
                      </View>
                    )}
                  </View>

                  <Text style={styles.modalTitle}>{selectedItem.name}</Text>
                  <Text style={styles.modalDescription}>{selectedItem.description}</Text>

                  <View style={styles.modalMeta}>
                    <Text style={styles.modalRating}>⭐ {selectedItem.rating?.toFixed(1) || '4.5'}</Text>
                    <Text style={styles.modalPrepTime}>🕒 {selectedItem.preparationTime}</Text>
                  </View>

                  <View style={styles.modalPriceRow}>
                    <View>
                      <Text style={styles.modalPrice}>
                        ₹{((selectedItem.discountPrice || selectedItem.price) || 0).toFixed(2)}
                      </Text>
                      {selectedItem.discountPrice && (
                        <Text style={styles.modalOriginalPrice}>
                          ₹{(selectedItem.price || 0).toFixed(2)}
                        </Text>
                      )}
                    </View>

                    <TouchableOpacity
                      style={[styles.modalAddButton, !selectedItem.available && styles.addButtonDisabled]}
                      onPress={() => {
                        if (selectedItem.available) {
                          handleAddToCart(selectedItem);
                          setModalVisible(false);
                        }
                      }}
                      disabled={!selectedItem.available}
                    >
                      <Text style={styles.modalAddButtonText}>
                        {selectedItem.available ? 'Add to Cart' : 'Unavailable'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  categoryContainer: {
    backgroundColor: '#FFF',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  categoryScroll: {
    paddingHorizontal: 16,
  },
  categoryTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginRight: 10,
    borderRadius: 25,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  categoryTabActive: {
    backgroundColor: '#FF7A00',
    borderColor: '#FF7A00',
  },
  categoryTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  categoryTabTextActive: {
    color: '#FFF',
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  resultsCount: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  cartBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cartBadgeIcon: {
    fontSize: 20,
  },
  cartCount: {
    backgroundColor: '#FF7A00',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  cartCountText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  menuCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    marginBottom: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  cardContent: {
    flexDirection: 'row',
  },
  itemInfo: {
    flex: 1,
    marginRight: 12,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  vegIndicator: {
    width: 18,
    height: 18,
    borderWidth: 2,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  vegGreen: {
    borderColor: '#2ECC71',
  },
  nonVegRed: {
    borderColor: '#E74C3C',
  },
  vegDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  dotGreen: {
    backgroundColor: '#2ECC71',
  },
  dotRed: {
    backgroundColor: '#E74C3C',
  },
  bestsellerBadge: {
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  bestsellerText: {
    fontSize: 11,
    color: '#FF7A00',
    fontWeight: '600',
  },
  itemName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  itemDescription: {
    fontSize: 13,
    color: '#888',
    lineHeight: 18,
    marginBottom: 8,
  },
  itemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  ratingContainer: {
    marginRight: 12,
  },
  ratingText: {
    fontSize: 13,
    color: '#F39C12',
    fontWeight: '600',
  },
  prepTime: {
    fontSize: 13,
    color: '#666',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  originalPrice: {
    fontSize: 14,
    color: '#999',
    textDecorationLine: 'line-through',
    marginLeft: 8,
  },
  imageContainer: {
    position: 'relative',
  },
  itemImage: {
    width: 110,
    height: 110,
    borderRadius: 12,
    backgroundColor: '#EEE',
  },
  discountBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#2ECC71',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  discountText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  addButton: {
    backgroundColor: '#FF7A00',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  addButtonInCart: {
    backgroundColor: '#2ECC71',
  },
  addButtonDisabled: {
    backgroundColor: '#CCC',
  },
  addButtonText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyEmoji: {
    fontSize: 50,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
  },
  floatingCartButton: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#2ECC71',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  floatingCartGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  floatingCartText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 12,
  },
  floatingCartBadge: {
    backgroundColor: '#FFF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  floatingCartBadgeText: {
    color: '#2ECC71',
    fontSize: 14,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
  },
  modalImage: {
    width: '100%',
    height: 220,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  modalClose: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseText: {
    fontSize: 18,
    color: '#333',
    fontWeight: 'bold',
  },
  modalBody: {
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  modalDescription: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 16,
  },
  modalMeta: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  modalRating: {
    fontSize: 16,
    color: '#F39C12',
    fontWeight: '600',
    marginRight: 20,
  },
  modalPrepTime: {
    fontSize: 16,
    color: '#666',
  },
  modalPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  modalPrice: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FF7A00',
  },
  modalOriginalPrice: {
    fontSize: 16,
    color: '#999',
    textDecorationLine: 'line-through',
  },
  modalAddButton: {
    backgroundColor: '#2ECC71',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
  },
  modalAddButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  reviewsWrapper: {
    marginTop: 20,
    marginBottom: 100,
    paddingHorizontal: 10,
  },
});

export default Menu;
