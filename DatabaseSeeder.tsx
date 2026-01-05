import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import api from './src/services/api';

const defaultRestaurants = [
  {
    name: 'Burger Palace',
    description: 'Premium burgers and American fast food with a modern twist. Fresh ingredients, handcrafted patties, and delicious sides.',
    cuisine: 'American, Fast Food',
    address: '123 Main Street, Downtown, NY 10001',
    phone: '+1 (555) 123-4567',
    email: 'info@burgerpalace.com',
    image: 'https://images.unsplash.com/photo-1568901346375-644f0bb7-3b?w=800&h=800',
    isActive: true
  },
  {
    name: 'Pizza Paradise',
    description: 'Authentic Italian pizzas made with traditional recipes and fresh ingredients. Wood-fired oven perfection.',
    cuisine: 'Italian, Pizza',
    address: '456 Oak Avenue, Little Italy, NY 10013',
    phone: '+1 (555) 234-5678',
    email: 'hello@pizzaparadise.com',
    image: 'https://images.unsplash.com/photo-1565299624956-55b1e465c302?w=800&h=800',
    isActive: true
  },
  {
    name: 'Sushi Master',
    description: 'Premium Japanese cuisine and fresh sushi. Expert chefs crafting authentic flavors with the finest ingredients.',
    cuisine: 'Japanese, Sushi',
    address: '789 Cherry Blossom Way, Japantown, NY 10013',
    phone: '+1 (555) 345-6789',
    email: 'contact@sushimaster.com',
    image: 'https://images.unsplash.com/photo-1579584437132-2a9c6a3b815?w=800&h=800',
    isActive: true
  },
  {
    name: 'Taco Fiesta',
    description: 'Authentic Mexican street food and traditional tacos. Bold flavors, fresh ingredients, and festive atmosphere.',
    cuisine: 'Mexican, Latin',
    address: '321 Fiesta Plaza, Spanish Harlem, NY 10029',
    phone: '+1 (555) 456-7890',
    email: 'hola@tacofiesta.com',
    image: 'https://images.unsplash.com/photo-1553909446-8244222493f?w=800&h=800',
    isActive: true
  },
  {
    name: 'Dragon Wok',
    description: 'Traditional Chinese cuisine and Asian fusion dishes. Wok-fried perfection with authentic recipes.',
    cuisine: 'Chinese, Asian',
    address: '654 Dragon Street, Chinatown, NY 10013',
    phone: '+1 (555) 567-8901',
    email: 'order@dragonwok.com',
    image: 'https://images.unsplash.com/photo-1565299624956-55b1e465c302?w=800&h=800',
    isActive: true
  },
  {
    name: 'Green Garden',
    description: 'Healthy vegetarian and vegan options. Fresh salads, organic ingredients, and nutritious meals.',
    cuisine: 'Healthy, Salads, Vegetarian',
    address: '987 Green Way, Union Square, NY 10003',
    phone: '+1 (555) 678-9012',
    email: 'grow@greengarden.com',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&h=800',
    isActive: true
  }
];

const menuItems = {
  'Burger Palace': [
    { name: 'Classic Burger', price: 12.99, description: 'Juicy beef patty with lettuce, tomato, onion', category: 'Burgers' },
    { name: 'Cheese Burger', price: 14.99, description: 'Classic burger with melted cheddar cheese', category: 'Burgers' },
    { name: 'BBQ Bacon Burger', price: 16.99, description: 'Beef patty with bacon, BBQ sauce, onion rings', category: 'Burgers' },
    { name: 'Veggie Burger', price: 11.99, description: 'Plant-based patty with fresh vegetables', category: 'Burgers' },
    { name: 'French Fries', price: 4.99, description: 'Crispy golden fries with sea salt', category: 'Sides' },
    { name: 'Onion Rings', price: 5.99, description: 'Crispy battered onion rings', category: 'Sides' },
    { name: 'Chocolate Shake', price: 6.99, description: 'Thick chocolate milkshake', category: 'Drinks' }
  ],
  'Pizza Paradise': [
    { name: 'Margherita Pizza', price: 14.99, description: 'Fresh mozzarella, tomato, basil', category: 'Pizza' },
    { name: 'Pepperoni Pizza', price: 16.99, description: 'Classic pepperoni with mozzarella', category: 'Pizza' },
    { name: 'Hawaiian Pizza', price: 15.99, description: 'Ham, pineapple, mozzarella', category: 'Pizza' },
    { name: 'Vegetarian Pizza', price: 14.99, description: 'Bell peppers, mushrooms, olives', category: 'Pizza' },
    { name: 'Garlic Bread', price: 6.99, description: 'Toasted garlic bread with herbs', category: 'Appetizers' },
    { name: 'Caesar Salad', price: 8.99, description: 'Romaine lettuce, parmesan, croutons', category: 'Salads' }
  ],
  'Sushi Master': [
    { name: 'California Roll', price: 12.99, description: 'Crab, avocado, cucumber', category: 'Rolls' },
    { name: 'Spicy Tuna Roll', price: 14.99, description: 'Spicy tuna, cucumber, avocado', category: 'Rolls' },
    { name: 'Salmon Nigiri', price: 8.99, description: 'Fresh salmon over rice', category: 'Nigiri' },
    { name: 'Tempura Roll', price: 13.99, description: 'Shrimp tempura, avocado, cucumber', category: 'Rolls' },
    { name: 'Miso Soup', price: 3.99, description: 'Traditional soybean paste soup', category: 'Soup' },
    { name: 'Edamame', price: 4.99, description: 'Steamed soybeans with sea salt', category: 'Appetizers' }
  ],
  'Taco Fiesta': [
    { name: 'Beef Tacos', price: 3.99, description: 'Seasoned beef with lettuce, cheese, salsa', category: 'Tacos' },
    { name: 'Chicken Tacos', price: 3.49, description: 'Grilled chicken with pico de gallo', category: 'Tacos' },
    { name: 'Fish Tacos', price: 4.99, description: 'Fried fish with cabbage slaw', category: 'Tacos' },
    { name: 'Vegetarian Tacos', price: 2.99, description: 'Black beans, corn, avocado', category: 'Tacos' },
    { name: 'Nachos', price: 8.99, description: 'Tortilla chips with cheese, jalapeños', category: 'Appetizers' },
    { name: 'Quesadilla', price: 7.99, description: 'Grilled cheese quesadilla with sour cream', category: 'Main' }
  ],
  'Dragon Wok': [
    { name: 'Sweet and Sour Chicken', price: 13.99, description: 'Crispy chicken in sweet and sour sauce', category: 'Main' },
    { name: 'Beef with Broccoli', price: 14.99, description: 'Stir-fried beef with fresh broccoli', category: 'Main' },
    { name: 'Vegetable Fried Rice', price: 9.99, description: 'Wok-fried rice with mixed vegetables', category: 'Rice' },
    { name: 'Chicken Lo Mein', price: 11.99, description: 'Stir-fried noodles with chicken', category: 'Noodles' },
    { name: 'Spring Rolls', price: 6.99, description: 'Crispy vegetable spring rolls', category: 'Appetizers' },
    { name: 'Hot and Sour Soup', price: 4.99, description: 'Spicy and tangy soup with tofu', category: 'Soup' }
  ],
  'Green Garden': [
    { name: 'Caesar Salad', price: 9.99, description: 'Romaine lettuce, parmesan, croutons', category: 'Salads' },
    { name: 'Greek Salad', price: 10.99, description: 'Feta cheese, olives, cucumber, tomatoes', category: 'Salads' },
    { name: 'Quinoa Bowl', price: 12.99, description: 'Quinoa with roasted vegetables', category: 'Bowls' },
    { name: 'Avocado Toast', price: 8.99, description: 'Toasted bread with mashed avocado', category: 'Breakfast' },
    { name: 'Green Smoothie', price: 6.99, description: 'Spinach, banana, apple, ginger', category: 'Drinks' },
    { name: 'Veggie Wrap', price: 9.99, description: 'Grilled vegetables in whole wheat wrap', category: 'Wraps' }
  ]
};

const DatabaseSeeder: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const seedRestaurants = async () => {
    addLog('🌱 Starting restaurant seeding...');
    
    for (const restaurant of defaultRestaurants) {
      try {
        addLog(`🍽️ Adding: ${restaurant.name}`);
        
        const response = await api.createAdminRestaurant(restaurant);
        
        if (response.success || response.data) {
          addLog(`✅ Success: ${restaurant.name}`);
        } else {
          addLog(`⚠️ Failed: ${restaurant.name} - ${response.message || 'Unknown error'}`);
        }
      } catch (error: any) {
        addLog(`❌ Error: ${restaurant.name} - ${error.message}`);
      }
    }
    
    addLog('🎉 Restaurant seeding completed!');
  };

  const seedMenuItems = async () => {
    addLog('🍕 Starting menu items seeding...');
    
    try {
      // Get all restaurants
      const restaurantsResponse = await api.getAdminRestaurants();
      const restaurants = restaurantsResponse.data || [];
      
      for (const restaurant of restaurants) {
        const items = (menuItems as any)[restaurant.name];
        if (items && items.length > 0) {
          addLog(`🍽️ Adding menu items for: ${restaurant.name}`);
          
          for (const item of items) {
            try {
              const menuItemData = {
                ...item,
                restaurantId: restaurant._id,
                isActive: true,
                preparationTime: '15-20 min',
                ingredients: item.description
              };
              
              const response = await api.createAdminFoodItem(menuItemData);
              
              if (response.success || response.data) {
                addLog(`✅ Added: ${item.name}`);
              } else {
                addLog(`⚠️ Failed: ${item.name} - ${response.message || 'Unknown error'}`);
              }
            } catch (error: any) {
              addLog(`❌ Error: ${item.name} - ${error.message}`);
            }
          }
        }
      }
      
      addLog('🎉 Menu items seeding completed!');
      
    } catch (error: any) {
      addLog(`💥 Menu items seeding failed: ${error.message}`);
    }
  };

  const seedAll = async () => {
    setLoading(true);
    setLogs([]);
    
    try {
      await seedRestaurants();
      await seedMenuItems();
      addLog('🌟 All seeding operations completed!');
      
      Alert.alert(
        'Success',
        'Database seeding completed successfully!',
        [{ text: 'OK' }]
      );
    } catch (error: any) {
      addLog(`💥 Seeding failed: ${error.message}`);
      
      Alert.alert(
        'Error',
        'Database seeding failed. Check logs for details.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const clearDatabase = async () => {
    Alert.alert(
      'Clear Database',
      'This will delete all restaurants and menu items. This action cannot be undone. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            setLogs([]);
            addLog('🗑️ Clearing database...');
            
            try {
              // Get all restaurants and delete them
              const restaurantsResponse = await api.getAdminRestaurants();
              const restaurants = restaurantsResponse.data || [];
              
              for (const restaurant of restaurants) {
                try {
                  await api.deleteAdminRestaurant(restaurant._id);
                  addLog(`🗑️ Deleted: ${restaurant.name}`);
                } catch (error: any) {
                  addLog(`❌ Failed to delete: ${restaurant.name} - ${error.message}`);
                }
              }
              
              addLog('🎉 Database cleared!');
              Alert.alert('Success', 'Database cleared successfully!');
            } catch (error: any) {
              addLog(`💥 Clear failed: ${error.message}`);
              Alert.alert('Error', 'Failed to clear database');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Database Seeding Tool</Text>
      <Text style={styles.subtitle}>Add default restaurants and menu items to your database</Text>
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.seedButton]}
          onPress={seedAll}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.buttonText}>🌱 Seed Database</Text>
          )}
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.button, styles.clearButton]}
          onPress={clearDatabase}
          disabled={loading}
        >
          <Text style={styles.buttonText}>🗑️ Clear Database</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView style={styles.logContainer}>
        <Text style={styles.logTitle}>Operation Logs:</Text>
        {logs.map((log, index) => (
          <Text key={index} style={styles.logText}>{log}</Text>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#F8F9FA',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 30,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  button: {
    flex: 1,
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  seedButton: {
    backgroundColor: '#2ECC71',
  },
  clearButton: {
    backgroundColor: '#E74C3C',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  logContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 15,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  logTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 10,
  },
  logText: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 2,
    fontFamily: 'monospace',
  },
});

export default DatabaseSeeder;
