// Restaurant Category Data Structure
// Use this structure to add categories to your database

export interface Category {
  _id?: string;
  name: string;
  description: string;
  icon?: string;
  color?: string;
  isActive: boolean;
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

// Default Categories for Food App
export const defaultCategories: Category[] = [
  {
    name: 'Appetizers',
    description: 'Start your meal with our delicious appetizers and small bites',
    icon: '🥗',
    color: '#FF6B6B',
    isActive: true,
    sortOrder: 1
  },
  {
    name: 'Main Course',
    description: 'Hearty and satisfying main dishes for a complete meal',
    icon: '🍽️',
    color: '#4ECDC4',
    isActive: true,
    sortOrder: 2
  },
  {
    name: 'Burgers',
    description: 'Juicy burgers with premium ingredients and fresh toppings',
    icon: '🍔',
    color: '#FF7A00',
    isActive: true,
    sortOrder: 3
  },
  {
    name: 'Pizza',
    description: 'Authentic wood-fired pizzas with fresh ingredients',
    icon: '🍕',
    color: '#E74C3C',
    isActive: true,
    sortOrder: 4
  },
  {
    name: 'Sushi & Rolls',
    description: 'Fresh sushi and expertly crafted rolls',
    icon: '🍱',
    color: '#9B59B6',
    isActive: true,
    sortOrder: 5
  },
  {
    name: 'Pasta',
    description: 'Classic Italian pasta dishes with rich sauces',
    icon: '🍝',
    color: '#F39C12',
    isActive: true,
    sortOrder: 6
  },
  {
    name: 'Salads',
    description: 'Fresh and healthy salads with premium ingredients',
    icon: '🥬',
    color: '#2ECC71',
    isActive: true,
    sortOrder: 7
  },
  {
    name: 'Soups',
    description: 'Warm and comforting soups made from scratch',
    icon: '🍲',
    color: '#E67E22',
    isActive: true,
    sortOrder: 8
  },
  {
    name: 'Desserts',
    description: 'Indulgent sweet treats to end your meal perfectly',
    icon: '🍰',
    color: '#FF69B4',
    isActive: true,
    sortOrder: 9
  },
  {
    name: 'Beverages',
    description: 'Refreshing drinks and beverages to complement your meal',
    icon: '🥤',
    color: '#3498DB',
    isActive: true,
    sortOrder: 10
  },
  {
    name: 'Sides',
    description: 'Perfect side dishes to complement your main course',
    icon: '🍟',
    color: '#95A5A6',
    isActive: true,
    sortOrder: 11
  },
  {
    name: 'Breakfast',
    description: 'Start your day with our delicious breakfast options',
    icon: '🍳',
    color: '#F1C40F',
    isActive: true,
    sortOrder: 12
  },
  {
    name: 'Tacos',
    description: 'Authentic Mexican tacos with fresh ingredients',
    icon: '🌮',
    color: '#E74C3C',
    isActive: true,
    sortOrder: 13
  },
  {
    name: 'Asian Cuisine',
    description: 'Flavorful Asian dishes from various regions',
    icon: '🥢',
    color: '#8E44AD',
    isActive: true,
    sortOrder: 14
  },
  {
    name: 'Healthy Options',
    description: 'Nutritious and healthy meal choices',
    icon: '🥑',
    color: '#27AE60',
    isActive: true,
    sortOrder: 15
  },
  {
    name: 'Kids Menu',
    description: 'Kid-friendly meals and smaller portions',
    icon: '🧸',
    color: '#FFB6C1',
    isActive: true,
    sortOrder: 16
  },
  {
    name: 'Special Combos',
    description: 'Value-packed combo meals and special offers',
    icon: '🎁',
    color: '#FF8C00',
    isActive: true,
    sortOrder: 17
  },
  {
    name: 'Seafood',
    description: 'Fresh seafood dishes from sustainable sources',
    icon: '🦐',
    color: '#00CED1',
    isActive: true,
    sortOrder: 18
  },
  {
    name: 'Vegetarian',
    description: 'Delicious vegetarian and plant-based options',
    icon: '🌱',
    color: '#2ECC71',
    isActive: true,
    sortOrder: 19
  },
  {
    name: 'Grill & BBQ',
    description: 'Smoky grilled items and BBQ specialties',
    icon: '🔥',
    color: '#D35400',
    isActive: true,
    sortOrder: 20
  }
];

// Restaurant-specific category mappings
export const restaurantCategoryMappings = {
  'Burger Palace': ['Burgers', 'Sides', 'Beverages', 'Desserts'],
  'Pizza Paradise': ['Pizza', 'Appetizers', 'Salads', 'Desserts', 'Beverages'],
  'Sushi Master': ['Sushi & Rolls', 'Appetizers', 'Soups', 'Beverages', 'Desserts'],
  'Taco Fiesta': ['Tacos', 'Appetizers', 'Beverages', 'Desserts', 'Sides'],
  'Dragon Wok': ['Asian Cuisine', 'Appetizers', 'Soups', 'Main Course', 'Beverages'],
  'Green Garden': ['Healthy Options', 'Salads', 'Vegetarian', 'Appetizers', 'Beverages', 'Desserts']
};

// API call examples for adding categories
export const categoryApiExamples = {
  // Single category creation
  createSingleCategory: {
    endpoint: '/admin/categories',
    method: 'POST',
    body: {
      name: 'Burgers',
      description: 'Juicy burgers with premium ingredients and fresh toppings',
      icon: '🍔',
      color: '#FF7A00',
      isActive: true,
      sortOrder: 3
    }
  },

  // Bulk category creation
  createBulkCategories: {
    endpoint: '/admin/categories/bulk',
    method: 'POST',
    body: {
      categories: defaultCategories
    }
  },

  // Update category
  updateCategory: {
    endpoint: '/admin/categories/:id',
    method: 'PUT',
    body: {
      name: 'Premium Burgers',
      description: 'Updated description for premium burgers',
      icon: '🍔',
      color: '#FF7A00',
      isActive: true,
      sortOrder: 3
    }
  }
};

// Database seeding function
export const seedCategories = async () => {
  try {
    // Using your adminApi service
    const adminApi = require('./src/services/adminApi').default;
    
    console.log('🌱 Seeding categories...');
    
    for (const category of defaultCategories) {
      try {
        const response = await adminApi.createCategory(category);
        console.log(`✅ Created category: ${category.name}`);
      } catch (error) {
        console.log(`⚠️ Category ${category.name} might already exist`);
      }
    }
    
    console.log('🎉 Category seeding completed!');
  } catch (error) {
    console.error('💥 Category seeding failed:', error);
  }
};
