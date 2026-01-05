import axios, { AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// API base URL - change this to your backend URL
const API_BASE_URL = 'http://192.168.0.16:8000/api';

class AdminApiService {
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
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid, remove it and redirect to login
          await AsyncStorage.removeItem('authToken');
          await AsyncStorage.removeItem('userData');
          // You might want to navigate to login screen here
        }
        return Promise.reject(error);
      }
    );
  }

  // Category endpoints
  async getCategories() {
    const response = await this.api.get('/categories');
    return response.data;
  }

  async createCategory(categoryData: { name: string; description: string }) {
    const response = await this.api.post('/categories', categoryData);
    return response.data;
  }

  async updateCategory(id: string, categoryData: { name: string; description: string }) {
    const response = await this.api.put(`/categories/${id}`, categoryData);
    return response.data;
  }

  async deleteCategory(id: string) {
    const response = await this.api.delete(`/categories/${id}`);
    return response.data;
  }

  // Food Item endpoints
  async getAdminFoodItems() {
    const response = await this.api.get('/admin/food-items');
    return response.data;
  }

  async createAdminFoodItem(itemData: {
    name: string;
    description: string;
    price: number;
    discountPrice?: number;
    category: string;
    image?: string;
    available: boolean;
    restaurantId: string;
  }) {
    const response = await this.api.post('/admin/food-items', itemData);
    return response.data;
  }

  async updateAdminFoodItem(id: string, itemData: {
    name: string;
    description: string;
    price: number;
    discountPrice?: number;
    category: string;
    image?: string;
    available: boolean;
    restaurantId: string;
  }) {
    const response = await this.api.put(`/admin/food-items/${id}`, itemData);
    return response.data;
  }

  async deleteAdminFoodItem(id: string) {
    const response = await this.api.delete(`/admin/food-items/${id}`);
    return response.data;
  }

  async toggleFoodItemAvailability(id: string) {
    const response = await this.api.patch(`/admin/food-items/${id}/toggle-availability`);
    return response.data;
  }

  // Offer endpoints
  async getAdminOffers() {
    const response = await this.api.get('/admin/offers');
    return response.data;
  }

  async createAdminOffer(offerData: {
    name: string;
    description: string;
    type: 'FLAT' | 'PERCENTAGE';
    discountValue: number;
    applicableItems?: string[];
    applicableCategories?: string[];
    startDate: string;
    endDate: string;
    isActive: boolean;
  }) {
    const response = await this.api.post('/admin/offers', offerData);
    return response.data;
  }

  async updateAdminOffer(id: string, offerData: {
    name: string;
    description: string;
    type: 'FLAT' | 'PERCENTAGE';
    discountValue: number;
    applicableItems?: string[];
    applicableCategories?: string[];
    startDate: string;
    endDate: string;
    isActive: boolean;
  }) {
    const response = await this.api.put(`/admin/offers/${id}`, offerData);
    return response.data;
  }

  async deleteAdminOffer(id: string) {
    const response = await this.api.delete(`/admin/offers/${id}`);
    return response.data;
  }

  async toggleOfferStatus(id: string) {
    const response = await this.api.patch(`/admin/offers/${id}/toggle-status`);
    return response.data;
  }

  // Restaurant endpoints
  async getAdminRestaurants() {
    const response = await this.api.get('/admin/restaurants');
    return response.data;
  }

  async createRestaurant(restaurantData: {
    name: string;
    description: string;
    cuisine: string;
    address: string;
    phone: string;
    email: string;
    image?: string;
  }) {
    const response = await this.api.post('/admin/restaurants', restaurantData);
    return response.data;
  }

  async updateRestaurant(id: string, restaurantData: {
    name: string;
    description: string;
    cuisine: string;
    address: string;
    phone: string;
    email: string;
    image?: string;
  }) {
    const response = await this.api.put(`/admin/restaurants/${id}`, restaurantData);
    return response.data;
  }

  async deleteRestaurant(id: string) {
    const response = await this.api.delete(`/admin/restaurants/${id}`);
    return response.data;
  }

  async toggleRestaurantStatus(id: string) {
    const response = await this.api.patch(`/admin/restaurants/${id}/toggle-status`);
    return response.data;
  }
}

export default new AdminApiService();
