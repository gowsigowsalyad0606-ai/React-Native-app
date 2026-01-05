// Database Seeding Script for Default Restaurants
// Run this script to populate your database with default restaurant data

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

const seedDatabase = async () => {
  console.log('🌱 Starting database seeding...');
  
  try {
    for (const restaurant of defaultRestaurants) {
      console.log(`🍽️ Adding restaurant: ${restaurant.name}`);
      
      try {
        const response = await api.createAdminRestaurant(restaurant);
        
        if (response.success || response.data) {
          console.log(`✅ Successfully added: ${restaurant.name}`);
        } else {
          console.log(`⚠️ Failed to add ${restaurant.name}: ${response.message || 'Unknown error'}`);
        }
      } catch (error) {
        console.error(`❌ Error adding ${restaurant.name}:`, error.message);
      }
    }
    
    console.log('🎉 Database seeding completed!');
    
  } catch (error) {
    console.error('💥 Database seeding failed:', error);
  }
};

// Function to add menu items for each restaurant
const seedMenuItems = async () => {
  console.log('🍕 Starting menu items seeding...');
  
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

  try {
    // First get all restaurants to map names to IDs
    const restaurantsResponse = await api.getAdminRestaurants();
    const restaurants = restaurantsResponse.data || [];
    
    for (const restaurant of restaurants) {
      const items = menuItems[restaurant.name];
      if (items && items.length > 0) {
        console.log(`🍽️ Adding menu items for: ${restaurant.name}`);
        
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
              console.log(`✅ Added menu item: ${item.name}`);
            } else {
              console.log(`⚠️ Failed to add ${item.name}: ${response.message || 'Unknown error'}`);
            }
          } catch (error) {
            console.error(`❌ Error adding ${item.name}:`, error.message);
          }
        }
      }
    }
    
    console.log('🎉 Menu items seeding completed!');
    
  } catch (error) {
    console.error('💥 Menu items seeding failed:', error);
  }
};

// Main execution function
const runSeeding = async () => {
  await seedDatabase();
  await seedMenuItems();
  console.log('🌟 All seeding operations completed!');
};

// Export for use in other files
export { seedDatabase, seedMenuItems, runSeeding, defaultRestaurants };

// Auto-run if this is the main module
if (typeof window === 'undefined' && require.main === module) {
  runSeeding();
}

// For React Native usage, you can call this from a component or button
export const seedDatabaseButton = () => {
  Alert.alert(
    'Seed Database',
    'This will add default restaurants and menu items to your database. Continue?',
    [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Seed Database', 
        onPress: runSeeding 
      }
    ]
  );
};
