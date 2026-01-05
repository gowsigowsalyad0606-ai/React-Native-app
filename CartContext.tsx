import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './src/AuthContext';
import api from './src/services/api';
import Config from './src/config';

export interface CartItem {
  _id: string;
  id?: string; // Support both formats
  menuItemId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  restaurantId?: string;
  restaurantName?: string;
  specialInstructions?: string;
  available?: boolean;
  category?: string;
  description?: string;
}

interface CartRestaurant {
  id: string;
  name: string;
}

export interface Offer {
  _id: string;
  name: string;
  description: string;
  type: 'FLAT' | 'PERCENTAGE';
  discountValue: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface AppliedOffer {
  offer: Offer;
  discount: number;
}

interface CartContextType {
  cartItems: CartItem[];
  cartTotal: number;
  cartSubtotal: number;
  cartItemCount: number;
  currentRestaurant: CartRestaurant | null;
  appliedOffer: AppliedOffer | null;
  availableOffers: Offer[];
  addToCart: (item: any, restaurantId: string, restaurantName: string) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  isItemInCart: (itemId: string) => boolean;
  getItemQuantity: (itemId: string) => number;
  applyOffer: (offer: Offer) => Promise<void>;
  removeOffer: () => void;
  loading: boolean;
  error: string | null;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// Normalize item ID to handle both 'id' and '_id' formats
const getItemId = (item: any): string => {
  return item._id || item.id || item.menuItemId || '';
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [currentRestaurant, setCurrentRestaurant] = useState<CartRestaurant | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [appliedOffer, setAppliedOffer] = useState<AppliedOffer | null>(null);
  const [availableOffers, setAvailableOffers] = useState<Offer[]>([]);
  const { isAuthenticated } = useAuth();

  // Calculate subtotal (before discounts)
  const cartSubtotal = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);

  // Calculate total (after discounts)
  const cartTotal = appliedOffer
    ? Math.max(0, cartSubtotal - appliedOffer.discount)
    : cartSubtotal;

  // Calculate total item count
  const cartItemCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  // Load cart from local storage on mount
  useEffect(() => {
    loadLocalCart();
  }, []);

  // Sync with backend when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      syncCartWithBackend();
    }
  }, [isAuthenticated]);

  // Save cart to local storage whenever it changes
  useEffect(() => {
    saveLocalCart();
  }, [cartItems, currentRestaurant]);

  const loadLocalCart = async () => {
    try {
      const savedCart = await AsyncStorage.getItem(Config.STORAGE_KEYS.CART_DATA);
      if (savedCart) {
        const cartData = JSON.parse(savedCart);
        setCartItems(cartData.items || []);
        setCurrentRestaurant(cartData.restaurant || null);
      }
    } catch (error) {
      console.error('Failed to load local cart:', error);
    }
  };

  const saveLocalCart = async () => {
    try {
      const cartData = {
        items: cartItems,
        restaurant: currentRestaurant,
        lastUpdated: new Date().toISOString(),
      };
      await AsyncStorage.setItem(Config.STORAGE_KEYS.CART_DATA, JSON.stringify(cartData));
    } catch (error) {
      console.error('Failed to save local cart:', error);
    }
  };

  const syncCartWithBackend = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.getCart();
      if (response.success && response.data) {
        // Normalize items to use consistent ID format and flatten nested values
        const normalizedItems = (response.data.items || []).map((item: any) => {
          const menuItem = item.menuItem || {};
          return {
            ...item,
            _id: getItemId(item),
            name: item.name || menuItem.name || 'Unnamed Item',
            price: item.price || menuItem.price || 0,
            image: item.image || menuItem.image || 'https://via.placeholder.com/150',
          };
        });
        setCartItems(normalizedItems);
        if (response.data.restaurant) {
          setCurrentRestaurant({
            id: response.data.restaurant._id || response.data.restaurant.id,
            name: response.data.restaurant.name,
          });
        }
      }
    } catch (err: any) {
      console.error('Failed to sync cart with backend:', err);
      // Don't show error for network issues - use local cart
    } finally {
      setLoading(false);
    }
  };

  // Add item to cart
  const addToCart = useCallback((item: any, restaurantId: string, restaurantName: string) => {
    // Check if switching restaurants
    if (currentRestaurant && currentRestaurant.id !== restaurantId) {
      // Clear cart when switching restaurants
      setCartItems([]);
      setAppliedOffer(null);
    }

    setCurrentRestaurant({ id: restaurantId, name: restaurantName });

    setCartItems((prevItems) => {
      const itemId = getItemId(item);
      const existingItemIndex = prevItems.findIndex(
        (cartItem) => getItemId(cartItem) === itemId
      );

      if (existingItemIndex > -1) {
        // Item exists, increment quantity
        const updatedItems = [...prevItems];
        updatedItems[existingItemIndex] = {
          ...updatedItems[existingItemIndex],
          quantity: updatedItems[existingItemIndex].quantity + 1,
        };
        return updatedItems;
      } else {
        // New item, add to cart
        const newItem: CartItem = {
          _id: itemId,
          menuItemId: item.menuItemId || itemId,
          name: item.name,
          price: item.price,
          image: item.image || 'https://via.placeholder.com/100',
          quantity: 1,
          restaurantId,
          restaurantName,
          description: item.description,
          category: item.category,
          available: item.available !== false,
        };
        return [...prevItems, newItem];
      }
    });

    // Sync with backend if authenticated
    if (isAuthenticated) {
      api.addToCart({
        menuItemId: item.menuItemId || getItemId(item),
        quantity: 1,
        specialInstructions: item.specialInstructions,
      }).catch((err) => {
        console.error('Failed to sync addToCart with backend:', err);
      });
    }
  }, [currentRestaurant, isAuthenticated]);

  // Remove item from cart completely
  const removeFromCart = useCallback((itemId: string) => {
    setCartItems((prevItems) => {
      const updatedItems = prevItems.filter((item) => getItemId(item) !== itemId);

      // Clear restaurant if cart becomes empty
      if (updatedItems.length === 0) {
        setCurrentRestaurant(null);
        setAppliedOffer(null);
      }

      return updatedItems;
    });

    // Sync with backend if authenticated
    if (isAuthenticated) {
      api.removeFromCart(itemId).catch((err) => {
        console.error('Failed to sync removeFromCart with backend:', err);
      });
    }
  }, [isAuthenticated]);

  // Update item quantity
  const updateQuantity = useCallback((itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }

    setCartItems((prevItems) => {
      return prevItems.map((item) => {
        if (getItemId(item) === itemId) {
          return { ...item, quantity };
        }
        return item;
      });
    });

    // Sync with backend if authenticated
    if (isAuthenticated) {
      api.updateCartItem(itemId, quantity).catch((err) => {
        console.error('Failed to sync updateQuantity with backend:', err);
      });
    }
  }, [isAuthenticated, removeFromCart]);

  // Clear entire cart
  const clearCart = useCallback(async () => {
    setCartItems([]);
    setCurrentRestaurant(null);
    setAppliedOffer(null);

    // Clear local storage
    try {
      await AsyncStorage.removeItem(Config.STORAGE_KEYS.CART_DATA);
    } catch (error) {
      console.error('Failed to clear local cart:', error);
    }

    // Sync with backend if authenticated
    if (isAuthenticated) {
      api.clearCart().catch((err) => {
        console.error('Failed to sync clearCart with backend:', err);
      });
    }
  }, [isAuthenticated]);

  // Check if item is in cart
  const isItemInCart = useCallback((itemId: string): boolean => {
    return cartItems.some((item) => getItemId(item) === itemId || item.menuItemId === itemId);
  }, [cartItems]);

  // Get quantity of specific item
  const getItemQuantity = useCallback((itemId: string): number => {
    const item = cartItems.find((item) => getItemId(item) === itemId || item.menuItemId === itemId);
    return item ? item.quantity : 0;
  }, [cartItems]);

  // Apply offer
  const applyOffer = async (offer: Offer) => {
    try {
      let discount = 0;

      if (offer.type === 'PERCENTAGE') {
        discount = (cartSubtotal * offer.discountValue) / 100;
      } else {
        discount = offer.discountValue;
      }

      setAppliedOffer({
        offer,
        discount: Math.min(discount, cartSubtotal), // Don't exceed subtotal
      });
    } catch (err: any) {
      console.error('Failed to apply offer:', err);
      setError(err.message || 'Failed to apply offer');
    }
  };

  // Remove offer
  const removeOffer = useCallback(() => {
    setAppliedOffer(null);
  }, []);

  // Refresh cart from backend
  const refreshCart = async () => {
    if (isAuthenticated) {
      await syncCartWithBackend();
    }
  };

  const value: CartContextType = {
    cartItems,
    cartTotal,
    cartSubtotal,
    cartItemCount,
    currentRestaurant,
    appliedOffer,
    availableOffers,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    isItemInCart,
    getItemQuantity,
    applyOffer,
    removeOffer,
    loading,
    error,
    refreshCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};