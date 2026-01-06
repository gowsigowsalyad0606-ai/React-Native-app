import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Config from '../config';

class ApiService {
  private async getAuthToken(): Promise<string | null> {
    return await AsyncStorage.getItem(Config.STORAGE_KEYS.AUTH_TOKEN);
  }

  private async performRequest<T = any>(
    url: string,
    options: RequestInit = {}
  ): Promise<T> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const data = await response.json();

      if (__DEV__) {
        console.log(`📥 ${response.status} ${url}`);
      }

      if (response.status === 401) {
        await AsyncStorage.removeItem(Config.STORAGE_KEYS.AUTH_TOKEN);
        await AsyncStorage.removeItem(Config.STORAGE_KEYS.USER_DATA);
      }

      if (!response.ok) {
        throw new Error(data.message || 'An error occurred');
      }

      return data;
    } catch (error: any) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  private async request<T = any>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = await this.getAuthToken();
    let url = endpoint.startsWith('http') ? endpoint : `${Config.API_BASE_URL}${endpoint}`;

    const headers: any = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      (headers as any)['Authorization'] = `Bearer ${token}`;
    }

    const requestOptions = { ...options, headers };

    if (__DEV__) {
      console.log(`📤 ${options.method || 'GET'} ${url}`);
      if (Platform.OS === 'android') {
        // Log to help user identify if the IP is correct
        console.log(`📡 Current Dev Config: ${Config.API_BASE_URL} (Reverse Proxy recommended)`);
      }
    }

    try {
      return await this.performRequest<T>(url, requestOptions);
    } catch (error: any) {
      // Automatic Fallback Logic for Android Emulators
      if (__DEV__ && Platform.OS === 'android' && (error.message === 'Network request failed' || error.name === 'AbortError')) {
        const isLocalhost = url.includes('localhost') || url.includes('127.0.0.1');
        const isEmulatorIP = url.includes('10.0.2.2');
        const isDevelopmentIP = url.includes(Config.DEVELOPMENT_IP);

        let fallbackUrl = '';
        if (isLocalhost) {
          fallbackUrl = url.replace(/localhost|127\.0\.0\.1/, '10.0.2.2');
        } else if (isEmulatorIP && Config.DEVELOPMENT_IP && !isDevelopmentIP) {
          // If 10.0.2.2 failed, and DEVELOPMENT_IP is different, try that
          fallbackUrl = url.replace('10.0.2.2', Config.DEVELOPMENT_IP);
        } else if (!isLocalhost && !isEmulatorIP && Config.DEVELOPMENT_IP && !isDevelopmentIP) {
          // If original URL was neither localhost nor 10.0.2.2, but still failed, try DEVELOPMENT_IP if not already tried
          // This assumes Config.API_BASE_URL might be something else initially, like a domain or another IP
          if (Config.API_BASE_URL.includes('localhost') || Config.API_BASE_URL.includes('127.0.0.1')) {
            fallbackUrl = url.replace(Config.API_BASE_URL, Config.API_BASE_URL.replace(/localhost|127\.0\.0\.1/, Config.DEVELOPMENT_IP));
          } else if (Config.API_BASE_URL.includes('10.0.2.2')) {
            fallbackUrl = url.replace(Config.API_BASE_URL, Config.API_BASE_URL.replace('10.0.2.2', Config.DEVELOPMENT_IP));
          }
        }


        if (fallbackUrl && fallbackUrl !== url) {
          console.warn(`🔄 Initial request failed. Retrying with fallback: ${fallbackUrl}`);
          try {
            return await this.performRequest<T>(fallbackUrl, requestOptions);
          } catch (fallbackError: any) {
            console.error(`❌ Fallback also failed: ${fallbackUrl}`);
            // If fallback also fails, re-throw the original error or the fallback error
            // For now, we'll let the final throw error handle it.
          }
        }

        // Diagnostic Tips
        console.warn(`❌ Fetch Error: ${error.message} for ${url}`);
        if (error.name === 'AbortError') {
          console.warn('⏱️  Request Timed Out! The server might be unreachable or extremely slow.');
        } else if (error.message === 'Network request failed') {
          console.warn('💡 Tip: Ensure your server is running and your device is on the same network.');
          console.warn('🛠️  Try running: adb reverse tcp:8000 tcp:8000');
          console.warn(`🎯 Target URL was: ${url}`);
          console.warn('🔍 Possible causes: Server not running, Firewall blocking port 8000, or ADB reverse failed.');
        }
      }
      throw error;
    }
  }

  // ===================== Admin Endpoints =====================
  async getCategories() {
    try {
      return await this.request('/categories');
    } catch (error) {
      return { success: true, data: [] };
    }
  }

  async createCategory(categoryData: { name: string; description: string }) {
    return await this.request('/categories', {
      method: 'POST',
      body: JSON.stringify(categoryData),
    });
  }

  async updateCategory(id: string, categoryData: { name: string; description: string }) {
    return await this.request(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(categoryData),
    });
  }

  async deleteCategory(id: string) {
    return await this.request(`/categories/${id}`, {
      method: 'DELETE',
    });
  }

  async getAdminFoodItems() {
    try {
      return await this.request('/menu-items');
    } catch (error) {
      return { success: true, data: [] };
    }
  }

  async createAdminFoodItem(itemData: any) {
    return await this.request('/menu-items', {
      method: 'POST',
      body: JSON.stringify(itemData),
    });
  }

  async updateAdminFoodItem(id: string, itemData: any) {
    return await this.request(`/menu-items/${id}`, {
      method: 'PUT',
      body: JSON.stringify(itemData),
    });
  }

  async deleteAdminFoodItem(id: string) {
    return await this.request(`/menu-items/${id}`, {
      method: 'DELETE',
    });
  }

  async toggleFoodItemAvailability(id: string) {
    return await this.request(`/menu-items/${id}/toggle-availability`, {
      method: 'PATCH',
    });
  }

  async getAdminOffers() {
    try {
      return await this.request('/admin/offers');
    } catch (error) {
      return { success: true, data: [] };
    }
  }

  async createAdminOffer(offerData: any) {
    return await this.request('/admin/offers', {
      method: 'POST',
      body: JSON.stringify(offerData),
    });
  }

  async updateAdminOffer(id: string, offerData: any) {
    return await this.request(`/admin/offers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(offerData),
    });
  }

  async deleteAdminOffer(id: string) {
    return await this.request(`/admin/offers/${id}`, {
      method: 'DELETE',
    });
  }

  async toggleOfferStatus(id: string) {
    return await this.request(`/admin/offers/${id}/toggle-status`, {
      method: 'PATCH',
    });
  }

  async getAdminRestaurants() {
    try {
      return await this.request('/admin/restaurants');
    } catch (error) {
      return { success: true, data: [] };
    }
  }

  async createAdminRestaurant(restaurantData: any) {
    return await this.request('/admin/restaurants', {
      method: 'POST',
      body: JSON.stringify(restaurantData),
    });
  }

  async updateAdminRestaurant(id: string, restaurantData: any) {
    return await this.request(`/admin/restaurants/${id}`, {
      method: 'PUT',
      body: JSON.stringify(restaurantData),
    });
  }

  async deleteAdminRestaurant(id: string) {
    return await this.request(`/admin/restaurants/${id}`, {
      method: 'DELETE',
    });
  }

  async toggleRestaurantStatus(id: string) {
    return await this.request(`/admin/restaurants/${id}/toggle-status`, {
      method: 'PATCH',
    });
  }

  async getAdminOrders(params?: any) {
    const queryString = params ? '?' + new URLSearchParams(params).toString() : '';
    try {
      return await this.request(`/admin/orders${queryString}`);
    } catch (error) {
      return { success: true, data: [] };
    }
  }

  async updateAdminOrderStatus(orderId: string, status: string) {
    return await this.request(`/admin/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async getAdminUsers() {
    try {
      return await this.request('/admin/users');
    } catch (error) {
      return { success: false, data: [] };
    }
  }

  async toggleUserStatus(id: string) {
    return await this.request(`/admin/users/${id}/toggle-status`, {
      method: 'PATCH',
    });
  }

  async getAdminAnalytics() {
    return await this.request('/admin/analytics');
  }

  async broadcastNotification(data: { title: string; message: string }) {
    return await this.request('/admin/notifications/broadcast', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getSystemHealth() {
    return await this.request('/admin/system/health');
  }

  async getAdminPayouts() {
    return await this.request('/admin/payouts');
  }

  async processAdminPayout(merchantId: string) {
    return await this.request(`/admin/payouts/${merchantId}/process`, {
      method: 'POST',
    });
  }

  async getRestaurantApplications() {
    return await this.request('/admin/restaurant-applications');
  }

  async approveRestaurantApplication(id: string) {
    return await this.request(`/admin/restaurant-applications/${id}/approve`, {
      method: 'PATCH',
    });
  }

  async rejectRestaurantApplication(id: string, reason: string) {
    return await this.request(`/admin/restaurant-applications/${id}/reject`, {
      method: 'PATCH',
      body: JSON.stringify({ reason }),
    });
  }

  // --- Restaurant Partner APIs ---
  async getPartnerProfile() {
    return await this.request('/restaurants/my-restaurant/profile');
  }

  async toggleMyRestaurantStatus() {
    return await this.request('/restaurants/my-restaurant/toggle-status', {
      method: 'PATCH',
    });
  }

  async registerPartner(data: any) {
    return await this.request('/restaurants/register-partner', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getPartnerOrders(params?: any) {
    const queryString = params ? '?' + new URLSearchParams(params).toString() : '';
    return await this.request(`/restaurants/my-restaurant/orders${queryString}`);
  }

  async updatePartnerOrderStatus(orderId: string, status: string) {
    return await this.request(`/restaurants/my-restaurant/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async getPartnerStats() {
    return await this.request('/restaurants/my-restaurant/stats');
  }

  async updatePartnerProfile(data: any) {
    return await this.request('/restaurants/my-restaurant/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async createPartnerMenuItem(itemData: any) {
    return await this.request('/menu-items', {
      method: 'POST',
      body: JSON.stringify(itemData),
    });
  }

  async updatePartnerMenuItem(id: string, itemData: any) {
    return await this.request(`/menu-items/${id}`, {
      method: 'PUT',
      body: JSON.stringify(itemData),
    });
  }

  async deletePartnerMenuItem(id: string) {
    return await this.request(`/menu-items/${id}`, {
      method: 'DELETE',
    });
  }

  async getDashboardStats() {
    try {
      return await this.request('/admin/stats');
    } catch (error) {
      return { success: false, data: {} };
    }
  }

  // ===================== User Endpoints =====================
  async login(email: string, password: string) {
    return await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(userData: any) {
    return await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async getCurrentUser() {
    return await this.request('/auth/me');
  }

  async forgotPassword(email: string) {
    return await this.request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async resetPassword(token: string, newPassword: string) {
    return await this.request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    });
  }

  async verifyResetToken(token: string) {
    return await this.request(`/auth/verify-reset-token/${token}`);
  }

  async getRestaurants(params?: any) {
    const queryString = params ? '?' + new URLSearchParams(params).toString() : '';
    try {
      const result = await this.request(`/restaurants${queryString}`);
      console.log('🍽️ getRestaurants result:', JSON.stringify(result).substring(0, 200));
      return result;
    } catch (error: any) {
      console.error('❌ getRestaurants failed:', error.message || error);
      return { success: false, data: [], error: error.message || 'Failed to fetch restaurants' };
    }
  }

  async getRestaurant(id: string) {
    return await this.request(`/restaurants/${id}`);
  }

  async getMenuItems(restaurantId: string) {
    try {
      return await this.request(`/restaurants/${restaurantId}/menu-items`);
    } catch (error) {
      return { success: false, data: [] };
    }
  }

  async getMyOrders(params?: any) {
    const queryString = params ? '?' + new URLSearchParams(params).toString() : '';
    try {
      return await this.request(`/orders/my-orders${queryString}`);
    } catch (error) {
      return { success: true, data: [] };
    }
  }

  async getOrder(id: string) {
    return await this.request(`/orders/${id}`);
  }

  async createOrder(orderData: any) {
    return await this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async cancelOrder(orderId: string) {
    return await this.request(`/orders/${orderId}/cancel`, {
      method: 'PATCH',
    });
  }

  async addToCart(itemData: any) {
    return await this.request('/orders/cart/add', {
      method: 'POST',
      body: JSON.stringify(itemData),
    });
  }

  async getCart() {
    return await this.request('/orders/cart');
  }

  async removeFromCart(menuItemId: string) {
    return await this.request(`/orders/cart/${menuItemId}`, {
      method: 'DELETE',
    });
  }

  async updateCartItem(menuItemId: string, quantity: number) {
    return await this.request('/orders/cart/update', {
      method: 'PATCH',
      body: JSON.stringify({ menuItemId, quantity }),
    });
  }

  async clearCart() {
    return await this.request('/orders/cart', {
      method: 'DELETE',
    });
  }

  async updateProfile(profileData: any) {
    return await this.request('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  // ===================== Payment Endpoints =====================
  async createPaymentIntent(orderId: string) {
    return await this.request('/payments/create-intent', {
      method: 'POST',
      body: JSON.stringify({ orderId }),
    });
  }

  async confirmPayment(orderId: string, paymentIntentId: string) {
    return await this.request('/payments/confirm', {
      method: 'POST',
      body: JSON.stringify({ orderId, paymentIntentId }),
    });
  }

  async refundOrder(orderId: string, reason?: string) {
    return await this.request('/payments/refund', {
      method: 'POST',
      body: JSON.stringify({ orderId, reason }),
    });
  }

  // ===================== Notification Endpoints =====================
  async registerFcmToken(token: string) {
    return await this.request('/notifications/register-token', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  }

  async unregisterFcmToken() {
    return await this.request('/notifications/unregister-token', {
      method: 'POST',
    });
  }

  async toggleNotifications(enabled: boolean) {
    return await this.request('/notifications/settings', {
      method: 'PATCH',
      body: JSON.stringify({ enabled }),
    });
  }

  async getNotifications() {
    return await this.request('/notifications');
  }

  async markNotificationRead(id: string) {
    return await this.request(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
  }

  // ===================== Delivery Partner Endpoints =====================
  async getAvailableOrders() {
    return await this.request('/delivery/available');
  }

  async getMyDeliveryTasks() {
    return await this.request('/delivery/my-tasks');
  }

  async getDeliveryStats() {
    return await this.request('/delivery/stats');
  }

  async getDeliveryHistory() {
    return await this.request('/delivery/history');
  }

  async acceptDeliveryOrder(orderId: string) {
    return await this.request(`/delivery/${orderId}/accept`, {
      method: 'PATCH',
    });
  }

  async pickupOrder(orderId: string) {
    return await this.request(`/delivery/${orderId}/pickup`, {
      method: 'PATCH',
    });
  }

  async deliverOrder(orderId: string) {
    return await this.request(`/delivery/${orderId}/deliver`, {
      method: 'PATCH',
    });
  }

  // ===================== Review Endpoints =====================
  async submitReview(reviewData: {
    orderId: string;
    rating: number;
    comment: string;
    title?: string;
    foodRating?: number;
    deliveryRating?: number;
  }) {
    return await this.request('/reviews', {
      method: 'POST',
      body: JSON.stringify(reviewData),
    });
  }

  async getRestaurantReviews(restaurantId: string, page: number = 1) {
    return await this.request(`/reviews/restaurant/${restaurantId}?page=${page}`);
  }

  async getMyReviews() {
    return await this.request('/reviews/my-reviews');
  }

  async canReviewOrder(orderId: string) {
    return await this.request(`/reviews/can-review/${orderId}`);
  }

  async updateReview(reviewId: string, updateData: any) {
    return await this.request(`/reviews/${reviewId}`, {
      method: 'PATCH',
      body: JSON.stringify(updateData),
    });
  }

  async respondToReview(reviewId: string, response: string) {
    return await this.request(`/reviews/${reviewId}/respond`, {
      method: 'POST',
      body: JSON.stringify({ text: response }),
    });
  }
}

export default new ApiService();
