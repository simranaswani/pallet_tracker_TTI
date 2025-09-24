const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/pallet-tracker';

const sampleDoors = [
  {
    doorId: 'DOOR-001',
    name: 'Loading Bay A',
    location: {
      x: 10,
      y: 20,
      zone: 'Loading Bay'
    },
    status: 'Active',
    type: 'Inbound',
    capacity: 50,
    currentLoad: 12,
    isOccupied: true,
    currentPalletId: 'PAL-001',
    lastActivity: new Date(),
    cameraId: 'CAM-001',
    notes: 'Main loading entrance'
  },
  {
    doorId: 'DOOR-002',
    name: 'Loading Bay B',
    location: {
      x: 15,
      y: 20,
      zone: 'Loading Bay'
    },
    status: 'Active',
    type: 'Inbound',
    capacity: 50,
    currentLoad: 8,
    isOccupied: false,
    lastActivity: new Date(Date.now() - 300000), // 5 minutes ago
    cameraId: 'CAM-002',
    notes: 'Secondary loading entrance'
  },
  {
    doorId: 'DOOR-003',
    name: 'Staging Area 1',
    location: {
      x: 80,
      y: 20,
      zone: 'Staging Area'
    },
    status: 'Active',
    type: 'Internal',
    capacity: 30,
    currentLoad: 15,
    isOccupied: true,
    currentPalletId: 'PAL-002',
    lastActivity: new Date(),
    cameraId: 'CAM-003',
    notes: 'Pre-staging zone'
  },
  {
    doorId: 'DOOR-004',
    name: 'Staging Area 2',
    location: {
      x: 85,
      y: 20,
      zone: 'Staging Area'
    },
    status: 'Active',
    type: 'Internal',
    capacity: 30,
    currentLoad: 22,
    isOccupied: false,
    lastActivity: new Date(Date.now() - 600000), // 10 minutes ago
    cameraId: 'CAM-004',
    notes: 'Secondary staging zone'
  },
  {
    doorId: 'DOOR-005',
    name: 'Wrapping Station 1',
    location: {
      x: 10,
      y: 80,
      zone: 'Wrapping Zone'
    },
    status: 'Active',
    type: 'Internal',
    capacity: 20,
    currentLoad: 8,
    isOccupied: true,
    currentPalletId: 'PAL-003',
    lastActivity: new Date(),
    cameraId: 'CAM-005',
    notes: 'Primary wrapping station'
  },
  {
    doorId: 'DOOR-006',
    name: 'Wrapping Station 2',
    location: {
      x: 15,
      y: 80,
      zone: 'Wrapping Zone'
    },
    status: 'Maintenance',
    type: 'Internal',
    capacity: 20,
    currentLoad: 0,
    isOccupied: false,
    lastActivity: new Date(Date.now() - 3600000), // 1 hour ago
    cameraId: 'CAM-006',
    notes: 'Under maintenance - belt replacement'
  },
  {
    doorId: 'DOOR-007',
    name: 'Outbound Gate A',
    location: {
      x: 80,
      y: 80,
      zone: 'Outbound Area'
    },
    status: 'Active',
    type: 'Outbound',
    capacity: 40,
    currentLoad: 18,
    isOccupied: false,
    lastActivity: new Date(Date.now() - 120000), // 2 minutes ago
    cameraId: 'CAM-007',
    notes: 'Main outbound exit'
  },
  {
    doorId: 'DOOR-008',
    name: 'Outbound Gate B',
    location: {
      x: 85,
      y: 80,
      zone: 'Outbound Area'
    },
    status: 'Inactive',
    type: 'Outbound',
    capacity: 40,
    currentLoad: 0,
    isOccupied: false,
    lastActivity: new Date(Date.now() - 7200000), // 2 hours ago
    cameraId: 'CAM-008',
    notes: 'Emergency outbound exit'
  }
];

async function seedDoors() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db();
    const doorsCollection = db.collection('doors');
    
    // Clear existing doors
    await doorsCollection.deleteMany({});
    console.log('Cleared existing doors');
    
    // Insert sample doors
    const result = await doorsCollection.insertMany(sampleDoors);
    console.log(`Inserted ${result.insertedCount} doors`);
    
    // Display the inserted doors
    const insertedDoors = await doorsCollection.find({}).toArray();
    console.log('\nInserted doors:');
    insertedDoors.forEach(door => {
      console.log(`- ${door.name} (${door.doorId}) - ${door.status} - ${door.type} - Zone: ${door.location.zone}`);
    });
    
  } catch (error) {
    console.error('Error seeding doors:', error);
  } finally {
    await client.close();
  }
}

// Run the seeding function
seedDoors();

