import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, DEMO_MODE } from '@/lib/mongodb';
import Door from '@/models/Door';

// Demo doors data
const demoDoors = [
  {
    _id: 'demo-door-1',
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
    lastActivity: new Date().toISOString(),
    cameraId: 'CAM-001',
    notes: 'Main loading entrance'
  },
  {
    _id: 'demo-door-2',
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
    lastActivity: new Date(Date.now() - 300000).toISOString(),
    cameraId: 'CAM-002',
    notes: 'Secondary loading entrance'
  },
  {
    _id: 'demo-door-3',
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
    lastActivity: new Date().toISOString(),
    cameraId: 'CAM-003',
    notes: 'Pre-staging zone'
  },
  {
    _id: 'demo-door-4',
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
    lastActivity: new Date(Date.now() - 600000).toISOString(),
    cameraId: 'CAM-004',
    notes: 'Secondary staging zone'
  },
  {
    _id: 'demo-door-5',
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
    lastActivity: new Date().toISOString(),
    cameraId: 'CAM-005',
    notes: 'Primary wrapping station'
  },
  {
    _id: 'demo-door-6',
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
    lastActivity: new Date(Date.now() - 3600000).toISOString(),
    cameraId: 'CAM-006',
    notes: 'Under maintenance - belt replacement'
  },
  {
    _id: 'demo-door-7',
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
    lastActivity: new Date(Date.now() - 120000).toISOString(),
    cameraId: 'CAM-007',
    notes: 'Main outbound exit'
  },
  {
    _id: 'demo-door-8',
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
    lastActivity: new Date(Date.now() - 7200000).toISOString(),
    cameraId: 'CAM-008',
    notes: 'Emergency outbound exit'
  }
];

export async function GET(request: NextRequest) {
  try {
    if (DEMO_MODE) {
      return NextResponse.json(demoDoors);
    }

    await connectToDatabase();
    
    const doors = await Door.find({}).sort({ name: 1 });
    
    return NextResponse.json(doors);
  } catch (error) {
    console.error('Error fetching doors:', error);
    return NextResponse.json(
      { error: 'Failed to fetch doors' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    
    const body = await request.json();
    const door = new Door(body);
    await door.save();
    
    return NextResponse.json(door, { status: 201 });
  } catch (error) {
    console.error('Error creating door:', error);
    return NextResponse.json(
      { error: 'Failed to create door' },
      { status: 500 }
    );
  }
}
