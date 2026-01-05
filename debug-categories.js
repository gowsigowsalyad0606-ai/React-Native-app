// Debug script to test category API endpoints
import api from './src/services/api';

// Test category creation
const testCategory = {
  name: 'Test Category',
  description: 'This is a test category for debugging'
};

async function testCategoryAPI() {
  console.log('🧪 Testing Category API...\n');

  try {
    // Test 1: Get all categories
    console.log('1. Testing getCategories...');
    const getResponse = await api.getCategories();
    console.log('✅ getCategories SUCCESS:', getResponse);
  } catch (error) {
    console.log('❌ getCategories FAILED:', error.message);
    console.log('Error details:', error.response?.data || error);
  }

  console.log('\n');

  try {
    // Test 2: Create a category
    console.log('2. Testing createCategory...');
    const createResponse = await api.createCategory(testCategory);
    console.log('✅ createCategory SUCCESS:', createResponse);
  } catch (error) {
    console.log('❌ createCategory FAILED:', error.message);
    console.log('Error details:', error.response?.data || error);
  }

  console.log('\n');

  try {
    // Test 3: Get categories again to see if new one was added
    console.log('3. Testing getCategories after creation...');
    const getResponse2 = await api.getCategories();
    console.log('✅ getCategories after creation SUCCESS:', getResponse2);
  } catch (error) {
    console.log('❌ getCategories after creation FAILED:', error.message);
    console.log('Error details:', error.response?.data || error);
  }
}

// Run the test
testCategoryAPI();
