import { NextRequest, NextResponse } from 'next/server';
import connectDB, { DEMO_MODE } from '@/lib/mongodb';
import Pallet from '@/models/Pallet';
import { demoStorage } from '@/lib/demo-storage';

export async function GET(request: NextRequest) {
  try {
    if (!DEMO_MODE) {
      await connectDB();
    }
    
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status');
    
    const skip = (page - 1) * limit;
    
    const filter: any = {};
    if (status) {
      filter.currentStatus = status;
    }
    
    let pallets, total;
    
    if (DEMO_MODE) {
      pallets = await demoStorage.pallets.find(filter, { skip, limit });
      total = await demoStorage.pallets.countDocuments(filter);
    } else {
      pallets = await Pallet.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();
      total = await Pallet.countDocuments(filter);
    }
    
    return NextResponse.json({
      pallets,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching pallets:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pallets' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!DEMO_MODE) {
      await connectDB();
    }
    
    const body = await request.json();
    const { palletId, source = 'camera_1' } = body;
    
    if (!palletId) {
      return NextResponse.json(
        { error: 'Pallet ID is required' },
        { status: 400 }
      );
    }
    
    let existingPallet, pallet;
    
    if (DEMO_MODE) {
      existingPallet = await demoStorage.pallets.findOne({ palletId });
      if (existingPallet) {
        return NextResponse.json(
          { error: 'Pallet with this ID already exists' },
          { status: 409 }
        );
      }
      
      pallet = await demoStorage.pallets.create({
        palletId,
        currentStatus: 'Unloaded',
        events: [{
          type: 'Unloaded',
          timestamp: new Date(),
          source,
          confidence: 0.95,
          notes: `Initial detection by ${source}`
        }],
      });
    } else {
      existingPallet = await Pallet.findOne({ palletId });
      if (existingPallet) {
        return NextResponse.json(
          { error: 'Pallet with this ID already exists' },
          { status: 409 }
        );
      }
      
      pallet = new Pallet({
        palletId,
        currentStatus: 'Unloaded',
        events: [{
          type: 'Unloaded',
          timestamp: new Date(),
          source,
          confidence: 0.95,
          notes: `Initial detection by ${source}`
        }],
        lastSeenAt: new Date(),
        currentLocation: source,
        isActive: true
      });
      
      await pallet.save();
    }
    
    return NextResponse.json(pallet, { status: 201 });
  } catch (error) {
    console.error('Error creating pallet:', error);
    return NextResponse.json(
      { error: 'Failed to create pallet' },
      { status: 500 }
    );
  }
}
