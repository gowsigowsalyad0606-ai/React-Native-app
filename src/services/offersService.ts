import axios, { AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// API base URL
const API_BASE_URL = 'http://192.168.0.16:8000/api';

class OffersApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      async (config) => {
        const token = await AsyncStorage.getItem('authToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );
  }

  async get(endpoint: string) {
    const response = await this.api.get(endpoint);
    return response.data;
  }

  async post(endpoint: string, data: any) {
    const response = await this.api.post(endpoint, data);
    return response.data;
  }

  async delete(endpoint: string) {
    const response = await this.api.delete(endpoint);
    return response.data;
  }
}

const offersApi = new OffersApiService();

export interface Offer {
  _id: string;
  name: string;
  description: string;
  type: 'FLAT' | 'PERCENTAGE';
  discountValue: number;
  applicableItems?: string[];
  applicableCategories?: string[];
  startDate: string;
  endDate: string;
  isActive: boolean;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
}

export interface AppliedOffer {
  offer: Offer;
  discountAmount: number;
  originalTotal: number;
  discountedTotal: number;
}

class OffersService {
  /**
   * Get all active offers
   */
  static async getActiveOffers(): Promise<{ success: boolean; data?: Offer[]; message?: string }> {
    try {
      const response = await offersApi.get('/offers/active');
      return response;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Failed to fetch offers'
      };
    }
  }

  /**
   * Get applicable offers for cart
   */
  static async getApplicableOffers(cartItems: any[], totalAmount: number): Promise<{ success: boolean; data?: Offer[]; message?: string }> {
    try {
      const response = await offersApi.post('/offers/applicable', {
        cartItems,
        totalAmount
      });
      return response;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Failed to fetch applicable offers'
      };
    }
  }

  /**
   * Apply offer to cart
   */
  static async applyOffer(offerId: string, cartItems: any[]): Promise<{ success: boolean; data?: AppliedOffer; message?: string }> {
    try {
      const response = await offersApi.post('/offers/apply', {
        offerId,
        cartItems
      });
      return response;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Failed to apply offer'
      };
    }
  }

  /**
   * Remove applied offer from cart
   */
  static async removeOffer(): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await offersApi.delete('/offers/remove');
      return response;
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Failed to remove offer'
      };
    }
  }

  /**
   * Calculate discount amount for an offer
   */
  static calculateDiscount(offer: Offer, totalAmount: number): number {
    if (offer.type === 'FLAT') {
      return Math.min(offer.discountValue, offer.maxDiscountAmount || Infinity);
    } else if (offer.type === 'PERCENTAGE') {
      const discount = (totalAmount * offer.discountValue) / 100;
      return Math.min(discount, offer.maxDiscountAmount || Infinity);
    }
    return 0;
  }

  /**
   * Check if offer is valid
   */
  static isOfferValid(offer: Offer): boolean {
    const now = new Date();
    const startDate = new Date(offer.startDate);
    const endDate = new Date(offer.endDate);
    
    return offer.isActive && now >= startDate && now <= endDate;
  }

  /**
   * Check if offer applies to cart items
   */
  static doesOfferApply(offer: Offer, cartItems: any[]): boolean {
    if (!this.isOfferValid(offer)) {
      return false;
    }

    // Check minimum order amount
    const cartTotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    if (offer.minOrderAmount && cartTotal < offer.minOrderAmount) {
      return false;
    }

    // Check applicable items
    if (offer.applicableItems && offer.applicableItems.length > 0) {
      const cartItemIds = cartItems.map(item => item.menuItemId);
      return offer.applicableItems.some(itemId => cartItemIds.includes(itemId));
    }

    // Check applicable categories
    if (offer.applicableCategories && offer.applicableCategories.length > 0) {
      const cartCategories = [...new Set(cartItems.map(item => item.category).filter(Boolean))];
      return offer.applicableCategories.some(category => cartCategories.includes(category));
    }

    return true;
  }

  /**
   * Format offer display text
   */
  static formatOfferText(offer: Offer): string {
    if (offer.type === 'FLAT') {
      return `$${offer.discountValue.toFixed(2)} OFF`;
    } else if (offer.type === 'PERCENTAGE') {
      return `${offer.discountValue}% OFF`;
    }
    return 'DISCOUNT';
  }

  /**
   * Get offer conditions text
   */
  static getOfferConditions(offer: Offer): string[] {
    const conditions: string[] = [];
    
    if (offer.minOrderAmount) {
      conditions.push(`Minimum order: $${offer.minOrderAmount.toFixed(2)}`);
    }
    
    if (offer.applicableItems && offer.applicableItems.length > 0) {
      conditions.push('Valid on selected items only');
    }
    
    if (offer.applicableCategories && offer.applicableCategories.length > 0) {
      conditions.push(`Valid on: ${offer.applicableCategories.join(', ')}`);
    }
    
    if (offer.maxDiscountAmount) {
      conditions.push(`Max discount: $${offer.maxDiscountAmount.toFixed(2)}`);
    }
    
    const endDate = new Date(offer.endDate);
    conditions.push(`Expires: ${endDate.toLocaleDateString()}`);
    
    return conditions;
  }
}

export default OffersService;
