// Test login API with mock mode
const axios = require('axios');

async function testLogin() {
  try {
    console.log('Testing login API with mock mode...');
    const response = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'admin@foodbuddy.com',
      password: 'admin123'
    });
    console.log('✅ Login successful:', response.data);
    console.log('Token:', response.data.data.token);
    console.log('User:', response.data.data.user);
  } catch (error) {
    console.log('❌ Login failed:', error.response?.data || error.message);
  }
}

testLogin();
