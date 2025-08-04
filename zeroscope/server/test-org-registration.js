const axios = require('axios');

const testOrgRegistration = async () => {
  try {
    console.log('Registering organization user...');
    const orgData = {
      username: 'testorg',
      email: 'testorg@zeroscope.com',
      password: 'password123',
      role: 'organization',
      org_name: 'Test Organization'
    };
    
    const response = await axios.post('http://localhost:5000/api/auth/register', orgData);
    console.log('Organization registered successfully:', response.data);
    
    // Now login with the organization
    console.log('Logging in as organization...');
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'testorg@zeroscope.com',
      password: 'password123'
    });
    
    console.log('Organization login successful:', loginResponse.data);
    
  } catch (error) {
    console.error('Test failed:', error.response?.data || error.message);
  }
};

testOrgRegistration(); 