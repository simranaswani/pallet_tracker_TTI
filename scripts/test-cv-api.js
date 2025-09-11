#!/usr/bin/env node

// CV API testing script for Pallet Tracker
// Simulates Computer Vision system sending events to the API
// Run with: node scripts/test-cv-api.js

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

// Simulate CV detection events
async function simulateCVDetection(palletId, stage, cameraId, confidence = 0.95) {
  const event = {
    type: stage,
    source: cameraId,
    confidence,
    notes: `CV detected by ${cameraId}`,
    boundingBox: {
      x: Math.floor(Math.random() * 200),
      y: Math.floor(Math.random() * 200),
      width: 100 + Math.floor(Math.random() * 50),
      height: 100 + Math.floor(Math.random() * 50),
    }
  };

  console.log(`\n🎥 CV Detection: ${palletId} at ${stage} by ${cameraId}`);
  
  // First ensure pallet exists
  await apiCall('/pallets', 'POST', { 
    palletId, 
    source: cameraId 
  });

  // Add the event
  const result = await apiCall(`/pallets/${palletId}/event`, 'POST', event);
  
  if (result.status === 200) {
    console.log(`✅ Event added successfully`);
  } else {
    console.log(`❌ Failed to add event`);
  }
  
  return result;
}

// Simulate complete pallet lifecycle
async function simulatePalletLifecycle(palletId) {
  console.log(`\n🚀 Starting lifecycle simulation for ${palletId}`);
  
  const stages = [
    { stage: 'Unloaded', camera: 'camera_1', delay: 2000 },
    { stage: 'Pre-Staging', camera: 'camera_2', delay: 3000 },
    { stage: 'Wrapping', camera: 'camera_3', delay: 4000 },
    { stage: 'Staging', camera: 'camera_4', delay: 2000 },
  ];

  for (const { stage, camera, delay } of stages) {
    await simulateCVDetection(palletId, stage, camera);
    await new Promise(resolve => setTimeout(resolve, delay));
  }
  
  console.log(`✅ Lifecycle completed for ${palletId}`);
}

// Simulate multiple pallets with different scenarios
async function simulateMultiplePallets() {
  console.log('\n📦 Simulating multiple pallets...');
  
  const scenarios = [
    { id: 'CV001', stages: ['Unloaded', 'Pre-Staging'] },
    { id: 'CV002', stages: ['Unloaded', 'Pre-Staging', 'Wrapping'] },
    { id: 'CV003', stages: ['Unloaded', 'Pre-Staging', 'Wrapping', 'Staging'] },
    { id: 'CV004', stages: ['Unloaded', 'Failed'] },
  ];

  for (const scenario of scenarios) {
    console.log(`\n📋 Scenario: ${scenario.id} - ${scenario.stages.join(' → ')}`);
    
    for (let i = 0; i < scenario.stages.length; i++) {
      const stage = scenario.stages[i];
      const camera = `camera_${i + 1}`;
      
      await simulateCVDetection(scenario.id, stage, camera);
      
      if (i < scenario.stages.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }
  }
}

// Simulate real-time CV detection
async function simulateRealTimeDetection() {
  console.log('\n⚡ Starting real-time CV simulation...');
  console.log('Press Ctrl+C to stop');
  
  const cameras = [
    { id: 'camera_1', name: 'Unloading Zone', stage: 'Unloaded' },
    { id: 'camera_2', name: 'Pre-Staging Area', stage: 'Pre-Staging' },
    { id: 'camera_3', name: 'Wrapping Station', stage: 'Wrapping' },
    { id: 'camera_4', name: 'Final Staging', stage: 'Staging' },
  ];

  let detectionCount = 0;
  
  const interval = setInterval(async () => {
    detectionCount++;
    const palletId = `RT${String(detectionCount).padStart(3, '0')}`;
    const camera = cameras[Math.floor(Math.random() * cameras.length)];
    const confidence = 0.85 + Math.random() * 0.15;
    
    await simulateCVDetection(palletId, camera.stage, camera.id, confidence);
  }, 5000 + Math.random() * 5000); // 5-10 seconds between detections

  // Stop after 2 minutes
  setTimeout(() => {
    clearInterval(interval);
    console.log('\n⏹️  Real-time simulation stopped');
  }, 120000);
}

// Test CV-specific features
async function testCVFeatures() {
  console.log('\n🔍 Testing CV-specific features...');
  
  // Test with high confidence detection
  await simulateCVDetection('CV_HIGH_CONF', 'Unloaded', 'camera_1', 0.98);
  
  // Test with low confidence detection
  await simulateCVDetection('CV_LOW_CONF', 'Pre-Staging', 'camera_2', 0.75);
  
  // Test with bounding box data
  const eventWithBoundingBox = {
    type: 'Wrapping',
    source: 'camera_3',
    confidence: 0.92,
    notes: 'CV detected with precise bounding box',
    boundingBox: {
      x: 150,
      y: 200,
      width: 120,
      height: 110
    }
  };
  
  await apiCall('/pallets', 'POST', { palletId: 'CV_BBOX', source: 'camera_3' });
  await apiCall('/pallets/CV_BBOX/event', 'POST', eventWithBoundingBox);
  
  // Test duplicate detection handling
  console.log('\n🔄 Testing duplicate detection handling...');
  await simulateCVDetection('CV_DUP', 'Unloaded', 'camera_1', 0.95);
  await simulateCVDetection('CV_DUP', 'Unloaded', 'camera_1', 0.90); // Should handle gracefully
}

// Main execution
async function main() {
  console.log('🎥 CV API Testing Suite for Pallet Tracker');
  console.log('==========================================\n');
  
  try {
    // Test basic CV detection
    await simulateCVDetection('CV_TEST_001', 'Unloaded', 'camera_1', 0.95);
    
    // Test complete lifecycle
    await simulatePalletLifecycle('CV_LIFECYCLE_001');
    
    // Test multiple scenarios
    await simulateMultiplePallets();
    
    // Test CV-specific features
    await testCVFeatures();
    
    // Test real-time simulation (optional)
    const args = process.argv.slice(2);
    if (args.includes('--realtime')) {
      await simulateRealTimeDetection();
    } else {
      console.log('\n💡 Run with --realtime flag to test continuous detection');
    }
    
    console.log('\n✅ All CV tests completed!');
    
  } catch (error) {
    console.error('\n❌ CV test suite failed:', error);
  }
}

// Run tests if this script is executed directly
if (require.main === module) {
  main();
}

module.exports = {
  apiCall,
  simulateCVDetection,
  simulatePalletLifecycle,
  simulateMultiplePallets,
  simulateRealTimeDetection,
  testCVFeatures
};
