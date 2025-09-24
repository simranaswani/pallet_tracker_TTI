// Sample data generation script for Pallet Tracker
// Run with: node scripts/sample-data.js

const samplePallets = [
  {
    palletId: 'PALLET001',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    currentStatus: 'Staging',
    events: [
      {
        type: 'Unloaded',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        source: 'CAM-001',
        doorId: 'DOOR-001',
        doorName: 'Loading Bay A',
        notes: 'Pallet unloaded from truck'
      },
      {
        type: 'Pre-Staging',
        timestamp: new Date(Date.now() - 90 * 60 * 1000), // 90 minutes ago
        source: 'CAM-003',
        doorId: 'DOOR-003',
        doorName: 'Staging Area 1',
        notes: 'Moved to pre-staging area'
      },
      {
        type: 'Wrapping',
        timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
        source: 'CAM-005',
        doorId: 'DOOR-005',
        doorName: 'Wrapping Station 1',
        notes: 'Wrapping completed'
      },
      {
        type: 'Staging',
        timestamp: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
        source: 'CAM-004',
        doorId: 'DOOR-004',
        doorName: 'Staging Area 2',
        notes: 'Ready for final staging'
      }
    ],
    completedAt: null,
    totalProcessingTime: 110 // minutes
  },
  {
    palletId: 'PALLET002',
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    currentStatus: 'Completed',
    events: [
      {
        type: 'Unloaded',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
        source: 'CAM-002',
        doorId: 'DOOR-002',
        doorName: 'Loading Bay B',
        notes: 'Pallet unloaded from truck'
      },
      {
        type: 'Pre-Staging',
        timestamp: new Date(Date.now() - 3.5 * 60 * 60 * 1000),
        source: 'CAM-003',
        doorId: 'DOOR-003',
        doorName: 'Staging Area 1',
        notes: 'Moved to pre-staging area'
      },
      {
        type: 'Wrapping',
        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
        notes: 'Wrapping completed'
      },
      {
        type: 'Staging',
        timestamp: new Date(Date.now() - 2.5 * 60 * 60 * 1000),
        notes: 'Staging completed'
      }
    ],
    completedAt: new Date(Date.now() - 2.5 * 60 * 60 * 1000),
    totalProcessingTime: 90 // minutes
  },
  {
    palletId: 'PALLET003',
    createdAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
    currentStatus: 'Pre-Staging',
    events: [
      {
        type: 'Unloaded',
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
        notes: 'Pallet unloaded from truck'
      },
      {
        type: 'Pre-Staging',
        timestamp: new Date(Date.now() - 20 * 60 * 1000), // 20 minutes ago
        notes: 'Moved to pre-staging area'
      }
    ],
    completedAt: null,
    totalProcessingTime: null
  },
  {
    palletId: 'PALLET004',
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    currentStatus: 'Wrapping',
    events: [
      {
        type: 'Unloaded',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
        notes: 'Pallet unloaded from truck'
      },
      {
        type: 'Pre-Staging',
        timestamp: new Date(Date.now() - 5.5 * 60 * 60 * 1000),
        notes: 'Moved to pre-staging area'
      },
      {
        type: 'Wrapping',
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
        notes: 'Wrapping started'
      }
    ],
    completedAt: null,
    totalProcessingTime: null
  },
  {
    palletId: 'PALLET005',
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
    currentStatus: 'Failed',
    events: [
      {
        type: 'Unloaded',
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
        notes: 'Pallet unloaded from truck'
      },
      {
        type: 'Failed',
        timestamp: new Date(Date.now() - 45 * 60 * 1000), // 45 minutes ago
        notes: 'Pallet damaged during handling'
      }
    ],
    completedAt: null,
    totalProcessingTime: null
  }
];

// Generate additional historical data for trends
const generateHistoricalData = () => {
  const historicalPallets = [];
  const today = new Date();
  
  for (let i = 1; i <= 7; i++) {
    const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
    const palletsPerDay = Math.floor(Math.random() * 10) + 5; // 5-15 pallets per day
    
    for (let j = 0; j < palletsPerDay; j++) {
      const palletId = `PALLET${String(i * 100 + j).padStart(3, '0')}`;
      const createdAt = new Date(date.getTime() + Math.random() * 24 * 60 * 60 * 1000);
      const processingTime = Math.floor(Math.random() * 120) + 30; // 30-150 minutes
      
      historicalPallets.push({
        palletId,
        createdAt,
        currentStatus: 'Completed',
        events: [
          {
            type: 'Unloaded',
            timestamp: createdAt,
            notes: 'Pallet unloaded from truck'
          },
          {
            type: 'Pre-Staging',
            timestamp: new Date(createdAt.getTime() + Math.random() * 30 * 60 * 1000),
            notes: 'Moved to pre-staging area'
          },
          {
            type: 'Wrapping',
            timestamp: new Date(createdAt.getTime() + Math.random() * 60 * 60 * 1000),
            notes: 'Wrapping completed'
          },
          {
            type: 'Staging',
            timestamp: new Date(createdAt.getTime() + processingTime * 60 * 1000),
            notes: 'Staging completed'
          }
        ],
        completedAt: new Date(createdAt.getTime() + processingTime * 60 * 1000),
        totalProcessingTime: processingTime
      });
    }
  }
  
  return historicalPallets;
};

const allSampleData = [...samplePallets, ...generateHistoricalData()];

console.log('Sample pallet data generated:');
console.log(JSON.stringify(allSampleData, null, 2));

// Export for use in other scripts
module.exports = {
  samplePallets,
  allSampleData,
  generateHistoricalData
};
