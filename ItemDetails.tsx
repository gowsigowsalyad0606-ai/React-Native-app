import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Image,
  ActivityIndicator,
  Share,
  TextInput,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { useCart } from './CartContext';
import api from './src/services/api';

type RootStackParamList = {
  ItemDetails: { itemId: string; restaurantId: string; restaurantName: string };
  Menu: { restaurantId: string; restaurantName: string };
};

interface ItemDetailsProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'ItemDetails'>;
  route: RouteProp<RootStackParamList, 'ItemDetails'>;
}

interface MenuItem {
  _id: string;
  name: string;
  price: number;
  image: string;
  description?: string;
  category?: string;
  isVeg?: boolean;
  isBestseller?: boolean;
  preparationTime?: string;
  ingredients?: string[];
  nutritionInfo?: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  customizations?: {
    name: string;
    options: { name: string; price: number }[];
  }[];
}

interface CustomizationOption {
  name: string;
  price: number;
}

interface Customization {
  name: string;
  options: CustomizationOption[];
}

const ItemDetails: React.FC<ItemDetailsProps> = ({ navigation, route }) => {
  const { itemId, restaurantId, restaurantName } = route.params;
  const { addToCart, isItemInCart, getItemQuantity } = useCart();
  const [item, setItem] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedCustomizations, setSelectedCustomizations] = useState<{ [key: string]: string }>({});
  const [specialInstructions, setSpecialInstructions] = useState('');

  React.useEffect(() => {
    fetchItemDetails();
  }, [itemId]);

  const fetchItemDetails = async () => {
    try {
      setError(null);
      const response = await api.getMenuItem(itemId);
      if (response.success) {
        setItem(response.data);
        // Initialize customizations with first option selected
        const initialCustomizations: { [key: string]: string } = {};
        response.data.customizations?.forEach((customization: Customization) => {
          if (customization.options.length > 0) {
            initialCustomizations[customization.name] = customization.options[0].name;
          }
        });
        setSelectedCustomizations(initialCustomizations);
      } else {
        setError(response.message || 'Failed to fetch item details');
      }
    } catch (error: any) {
      setError(error.message || 'Failed to fetch item details');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!item) return;

    const cartItem = {
      _id: item._id,
      menuItemId: item._id,
      name: item.name,
      price: item.price,
      image: item.image,
      quantity,
      specialInstructions,
      customizations: selectedCustomizations,
    };

    addToCart(cartItem, restaurantId, restaurantName);
    
    Alert.alert(
      'Added to Cart! 🎉',
      `${item.name} has been added to your cart.`,
      [
        { text: 'Continue Shopping' },
        { text: 'View Cart', onPress: () => navigation.navigate('Cart' as any) }
      ]
    );
  };

  const handleShare = async () => {
    if (!item) return;

    try {
      await Share.share({
        message: `Check out ${item.name} from ${restaurantName}! Only $${item.price.toFixed(2)}`,
        title: item.name,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const updateQuantity = (delta: number) => {
    const newQuantity = quantity + delta;
    if (newQuantity >= 1 && newQuantity <= 10) {
      setQuantity(newQuantity);
    }
  };

  const calculateTotalPrice = () => {
    if (!item) return 0;
    
    let totalPrice = item.price * quantity;
    
    // Add customization prices
    Object.entries(selectedCustomizations).forEach(([customizationName, selectedOption]) => {
      const customization = item.customizations?.find(c => c.name === customizationName);
      const option = customization?.options.find(o => o.name === selectedOption);
      if (option) {
        totalPrice += option.price * quantity;
      }
    });
    
    return totalPrice;
  };

  const inCart = item ? isItemInCart(item._id) : false;
  const cartQuantity = item ? getItemQuantity(item._id) : 0;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF7A00" />
        <Text style={styles.loadingText}>Loading item details...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>❌ {error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchItemDetails}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!item) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Item not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.imageContainer}>
          <Image source={{ uri: item.image }} style={styles.itemImage} />
          {item.isBestseller && (
            <LinearGradient
              colors={['#FF6B35', '#F7931E']}
              style={styles.bestsellerBadge}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.bestsellerText}>⭐ Bestseller</Text>
            </LinearGradient>
          )}
          {item.isVeg !== undefined && (
            <View style={[styles.vegIndicator, item.isVeg ? styles.vegBadge : styles.nonVegBadge]}>
              <View style={[styles.vegDot, item.isVeg ? styles.vegDotGreen : styles.vegDotRed]} />
            </View>
          )}
        </View>

        <View style={styles.detailsContainer}>
          <View style={styles.header}>
            <Text style={styles.itemName}>{item.name}</Text>
            <View style={styles.priceContainer}>
              <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
              {item.preparationTime && (
                <Text style={styles.prepTime}>🕒 {item.preparationTime}</Text>
              )}
            </View>
          </View>

          {item.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Description</Text>
              <Text style={styles.description}>{item.description}</Text>
            </View>
          )}

          {item.ingredients && item.ingredients.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Ingredients</Text>
              <Text style={styles.ingredients}>{item.ingredients.join(', ')}</Text>
            </View>
          )}

          {item.nutritionInfo && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Nutrition Information</Text>
              <View style={styles.nutritionGrid}>
                <View style={styles.nutritionItem}>
                  <Text style={styles.nutritionLabel}>Calories</Text>
                  <Text style={styles.nutritionValue}>{item.nutritionInfo.calories}</Text>
                </View>
                <View style={styles.nutritionItem}>
                  <Text style={styles.nutritionLabel}>Protein</Text>
                  <Text style={styles.nutritionValue}>{item.nutritionInfo.protein}g</Text>
                </View>
                <View style={styles.nutritionItem}>
                  <Text style={styles.nutritionLabel}>Carbs</Text>
                  <Text style={styles.nutritionValue}>{item.nutritionInfo.carbs}g</Text>
                </View>
                <View style={styles.nutritionItem}>
                  <Text style={styles.nutritionLabel}>Fat</Text>
                  <Text style={styles.nutritionValue}>{item.nutritionInfo.fat}g</Text>
                </View>
              </View>
            </View>
          )}

          {item.customizations && item.customizations.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Customizations</Text>
              {item.customizations.map((customization) => (
                <View key={customization.name} style={styles.customizationGroup}>
                  <Text style={styles.customizationLabel}>{customization.name}</Text>
                  <View style={styles.optionsContainer}>
                    {customization.options.map((option) => (
                      <TouchableOpacity
                        key={option.name}
                        style={[
                          styles.optionButton,
                          selectedCustomizations[customization.name] === option.name && styles.optionButtonSelected
                        ]}
                        onPress={() => setSelectedCustomizations(prev => ({
                          ...prev,
                          [customization.name]: option.name
                        }))}
                      >
                        <Text style={[
                          styles.optionText,
                          selectedCustomizations[customization.name] === option.name && styles.optionTextSelected
                        ]}>
                          {option.name}
                          {option.price > 0 && ` (+$${option.price.toFixed(2)})`}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Special Instructions</Text>
            <Text style={styles.instructionLabel}>Any special requests?</Text>
            <Text style={styles.instructionPlaceholder}>(e.g., extra spicy, no onions)</Text>
            <TextInput
              style={styles.instructionInput}
              multiline
              value={specialInstructions}
              onChangeText={setSpecialInstructions}
              placeholder="Enter your special instructions here..."
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.quantitySection}>
            <Text style={styles.sectionTitle}>Quantity</Text>
            <View style={styles.quantityContainer}>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => updateQuantity(-1)}
                disabled={quantity <= 1}
              >
                <Text style={styles.quantityButtonText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.quantityText}>{quantity}</Text>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => updateQuantity(1)}
                disabled={quantity >= 10}
              >
                <Text style={styles.quantityButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.totalSection}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Price</Text>
              <Text style={styles.totalPrice}>${calculateTotalPrice().toFixed(2)}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
          <Text style={styles.shareButtonText}>📤 Share</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.addToCartButton, inCart && styles.addToCartButtonActive]}
          onPress={handleAddToCart}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={inCart ? ['#FF7A00', '#FF9500'] : ['#2ECC71', '#27AE60']}
            style={styles.addToCartGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.addToCartText}>
              {inCart ? `Add More (${cartQuantity} in cart)` : 'Add to Cart'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  content: {
    flex: 1,
  },
  imageContainer: {
    position: 'relative',
    height: 300,
  },
  itemImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  bestsellerBadge: {
    position: 'absolute',
    top: 20,
    left: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  bestsellerText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: 'Poppins-Bold',
  },
  vegIndicator: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  vegBadge: {
    borderColor: '#2ECC71',
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
  },
  nonVegBadge: {
    borderColor: '#E74C3C',
    backgroundColor: 'rgba(231, 76, 60, 0.1)',
  },
  vegDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  vegDotGreen: {
    backgroundColor: '#2ECC71',
  },
  vegDotRed: {
    backgroundColor: '#E74C3C',
  },
  detailsContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -30,
    paddingTop: 40,
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  header: {
    marginBottom: 20,
  },
  itemName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    fontFamily: 'Poppins-Bold',
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemPrice: {
    fontSize: 22,
    color: '#FF7A00',
    fontWeight: 'bold',
    fontFamily: 'Poppins-Bold',
  },
  prepTime: {
    fontSize: 14,
    color: '#666',
    fontFamily: 'Poppins-Regular',
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    fontFamily: 'Poppins-Bold',
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    fontFamily: 'Poppins-Regular',
  },
  ingredients: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    fontFamily: 'Poppins-Regular',
  },
  nutritionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  nutritionItem: {
    width: '48%',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    alignItems: 'center',
  },
  nutritionLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    fontFamily: 'Poppins-Regular',
  },
  nutritionValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
    fontFamily: 'Poppins-Bold',
  },
  customizationGroup: {
    marginBottom: 20,
  },
  customizationLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    fontFamily: 'Poppins-Bold',
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  optionButton: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  optionButtonSelected: {
    backgroundColor: '#FF7A00',
    borderColor: '#FF7A00',
  },
  optionText: {
    fontSize: 14,
    color: '#666',
    fontFamily: 'Poppins-Regular',
  },
  optionTextSelected: {
    color: '#FFFFFF',
  },
  instructionLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
    fontFamily: 'Poppins-Regular',
  },
  instructionPlaceholder: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
    fontFamily: 'Poppins-Regular',
  },
  instructionInput: {
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#F8F9FA',
    fontFamily: 'Poppins-Regular',
    minHeight: 80,
    textAlignVertical: 'top',
  },
  quantitySection: {
    marginBottom: 20,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  quantityButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E9ECEF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    fontSize: 20,
    color: '#333',
    fontWeight: 'bold',
    fontFamily: 'Poppins-Bold',
  },
  quantityText: {
    fontSize: 18,
    color: '#333',
    fontWeight: 'bold',
    fontFamily: 'Poppins-Bold',
    minWidth: 30,
    textAlign: 'center',
  },
  totalSection: {
    borderTopWidth: 2,
    borderTopColor: '#FF7A00',
    paddingTop: 15,
    marginTop: 10,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 18,
    color: '#333',
    fontWeight: 'bold',
    fontFamily: 'Poppins-Bold',
  },
  totalPrice: {
    fontSize: 24,
    color: '#FF7A00',
    fontWeight: 'bold',
    fontFamily: 'Poppins-Bold',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  shareButton: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  shareButtonText: {
    fontSize: 14,
    color: '#666',
    fontFamily: 'Poppins-Regular',
  },
  addToCartButton: {
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#2ECC71',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    flex: 1,
    marginLeft: 15,
  },
  addToCartButtonActive: {
    shadowColor: '#FF7A00',
  },
  addToCartGradient: {
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addToCartText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'Poppins-Bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
    fontFamily: 'Poppins-Regular',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    paddingHorizontal: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#E74C3C',
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: 'Poppins-Regular',
  },
  retryButton: {
    backgroundColor: '#FF7A00',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Poppins-SemiBold',
  },
});

export default ItemDetails;
