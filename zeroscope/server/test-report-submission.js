const axios = require('axios');

const testReportSubmission = async () => {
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
    
    // First, create a program to submit a report to
    console.log('Creating a test program...');
    const programData = {
      title: 'Test Program for Reports',
      description: 'This is a test program for submitting bug reports. It includes various security testing scenarios and provides a comprehensive scope for security researchers.',
      scope: 'Test domains and applications are in scope for this program. This includes web applications, mobile apps, and API endpoints.',
      rules: 'Researchers must follow responsible disclosure guidelines. No automated testing tools are allowed. All findings must be reported through the platform.'
    };
    
    const programResponse = await axios.post('http://localhost:5000/api/programs', programData);
    const programId = programResponse.data.program.id;
    console.log('Program created successfully with ID:', programId);
    
    // Now test report submission
    console.log('Testing report submission...');
    const reportData = {
      program_id: programId,
      title: 'Test Bug Report',
      description: 'This is a test bug report for testing the submission functionality. It includes detailed information about a security vulnerability found during testing.',
      severity: 'medium'
    };
    
    const reportResponse = await axios.post('http://localhost:5000/api/reports', reportData);
    console.log('Report submitted successfully:', reportResponse.data);
    
    // Test status update
    console.log('Testing status update...');
    const statusResponse = await axios.put(`http://localhost:5000/api/reports/${reportResponse.data.report.id}/status`, {
      status: 'accepted'
    });
    console.log('Status updated successfully:', statusResponse.data);
    
    // Test severity update
    console.log('Testing severity update...');
    const severityResponse = await axios.put(`http://localhost:5000/api/reports/${reportResponse.data.report.id}/severity`, {
      severity: 'high'
    });
    console.log('Severity updated successfully:', severityResponse.data);
    
    // Test reward assignment
    console.log('Testing reward assignment...');
    const rewardData = {
      report_id: reportResponse.data.report.id,
      reward_type: 'cash',
      amount: '500',
      description: 'Cash reward for finding this security vulnerability'
    };
    
    const rewardResponse = await axios.post('http://localhost:5000/api/rewards', rewardData);
    console.log('Reward assigned successfully:', rewardResponse.data);
    
  } catch (error) {
    console.error('Test failed:', error.response?.data || error.message);
  }
};

testReportSubmission(); 