// API testing script for Pallet Tracker
// Run with: node scripts/test-api.js

const BASE_URL = 'http://localhost:3000/api';

// Helper function to make API calls
async function apiCall(endpoint, method = 'GET', data = null) {
  const url = `${BASE_URL}${endpoint}`;
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };
  
  if (data) {
    options.body = JSON.stringify(data);
  }
  
  try {
    const response = await fetch(url, options);
    const result = await response.json();
    
    console.log(`${method} ${endpoint}:`, response.status, result);
    return { status: response.status, data: result };
  } catch (error) {
    console.error(`Error ${method} ${endpoint}:`, error.message);
    return { status: 500, error: error.message };
  }
}

// Test functions
async function testCreatePallet() {
  console.log('\n=== Testing Pallet Creation ===');
  
  const palletData = {
    palletId: 'TEST001'
  };
  
  await apiCall('/pallets', 'POST', palletData);
}

async function testGetPallets() {
  console.log('\n=== Testing Get All Pallets ===');
  
  await apiCall('/pallets');
  await apiCall('/pallets?page=1&limit=5');
  await apiCall('/pallets?status=Unloaded');
}

async function testGetPalletById() {
  console.log('\n=== Testing Get Pallet by ID ===');
  
  await apiCall('/pallets/TEST001');
  await apiCall('/pallets/NONEXISTENT');
}

async function testAddEvent() {
  console.log('\n=== Testing Add Event ===');
  
  // Add Pre-Staging event
  await apiCall('/pallets/TEST001/event', 'POST', {
    type: 'Pre-Staging',
    notes: 'Moved to pre-staging area'
  });
  
  // Add Wrapping event
  await apiCall('/pallets/TEST001/event', 'POST', {
    type: 'Wrapping',
    notes: 'Wrapping completed'
  });
  
  // Add Staging event
  await apiCall('/pallets/TEST001/event', 'POST', {
    type: 'Staging',
    notes: 'Ready for final staging'
  });
}

async function testGetKPIs() {
  console.log('\n=== Testing Get KPIs ===');
  
  await apiCall('/kpis');
}

async function testConfig() {
  console.log('\n=== Testing Config ===');
  
  // Get current config
  await apiCall('/config');
  
  // Update config
  await apiCall('/config', 'POST', {
    key: 'maxUnloadingTime',
    value: 45,
    description: 'Maximum time allowed in Unloading stage (minutes)'
  });
  
  // Get updated config
  await apiCall('/config');
}

async function testPalletLifecycle() {
  console.log('\n=== Testing Complete Pallet Lifecycle ===');
  
  // Create a new pallet
  const createResult = await apiCall('/pallets', 'POST', {
    palletId: 'LIFECYCLE001'
  });
  
  if (createResult.status === 201) {
    const palletId = 'LIFECYCLE001';
    
    // Simulate the complete lifecycle
    const stages = [
      { type: 'Pre-Staging', notes: 'Moved to pre-staging area', delay: 1000 },
      { type: 'Wrapping', notes: 'Wrapping completed', delay: 2000 },
      { type: 'Staging', notes: 'Staging completed', delay: 3000 }
    ];
    
    for (const stage of stages) {
      console.log(`\nAdding ${stage.type} event...`);
      await new Promise(resolve => setTimeout(resolve, stage.delay));
      
      await apiCall(`/pallets/${palletId}/event`, 'POST', {
        type: stage.type,
        notes: stage.notes
      });
      
      // Check pallet status
      await apiCall(`/pallets/${palletId}`);
    }
    
    console.log('\nPallet lifecycle completed!');
  }
}

async function runAllTests() {
  console.log('🚀 Starting Pallet Tracker API Tests...\n');
  
  try {
    await testCreatePallet();
    await testGetPallets();
    await testGetPalletById();
    await testAddEvent();
    await testGetKPIs();
    await testConfig();
    await testPalletLifecycle();
    
    console.log('\n✅ All tests completed!');
  } catch (error) {
    console.error('\n❌ Test suite failed:', error);
  }
}

// Run tests if this script is executed directly
if (require.main === module) {
  runAllTests();
}

module.exports = {
  apiCall,
  testCreatePallet,
  testGetPallets,
  testGetPalletById,
  testAddEvent,
  testGetKPIs,
  testConfig,
  testPalletLifecycle,
  runAllTests
};
