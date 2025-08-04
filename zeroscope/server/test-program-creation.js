const axios = require('axios');

const testProgramCreation = async () => {
  try {
    // First, login as admin to get a token
    console.log('Testing login...');
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'admin@zeroscope.com',
      password: 'admin123'
    });
    
    const token = loginResponse.data.token;
    console.log('Login successful, token received');
    
    // Set up axios with the token
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    
    // Test program creation
    console.log('Testing program creation...');
    const programData = {
      title: 'Test Bug Bounty Program',
      description: 'This is a test bug bounty program for testing purposes. It includes various security testing scenarios and provides a comprehensive scope for security researchers.',
      scope: 'Test domains and applications are in scope for this program. This includes web applications, mobile apps, and API endpoints.',
      rules: 'Researchers must follow responsible disclosure guidelines. No automated testing tools are allowed. All findings must be reported through the platform.'
    };
    
    const createResponse = await axios.post('http://localhost:5000/api/programs', programData);
    console.log('Program created successfully:', createResponse.data);
    
  } catch (error) {
    console.error('Test failed:', error.response?.data || error.message);
  }
};

testProgramCreation(); 