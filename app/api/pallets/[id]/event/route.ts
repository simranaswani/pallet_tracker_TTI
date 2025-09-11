import { NextRequest, NextResponse } from 'next/server';
import connectDB, { DEMO_MODE } from '@/lib/mongodb';
import Pallet from '@/models/Pallet';
import { demoStorage } from '@/lib/demo-storage';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    if (!DEMO_MODE) {
      await connectDB();
    }
    
    const body = await request.json();
    const { 
      type, 
      notes, 
      source = 'camera_1', 
      confidence = 0.95,
      boundingBox 
    } = body;
    
    if (!type) {
      return NextResponse.json(
        { error: 'Event type is required' },
        { status: 400 }
      );
    }
    
    const validTypes = ['Unloaded', 'Pre-Staging', 'Wrapping', 'Staging', 'Failed'];
    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { error: 'Invalid event type' },
        { status: 400 }
      );
    }
    
    let pallet;
    
    if (DEMO_MODE) {
      pallet = await demoStorage.pallets.findOne({ palletId: params.id });
    } else {
      pallet = await Pallet.findOne({ palletId: params.id });
    }
    
    if (!pallet) {
      return NextResponse.json(
        { error: 'Pallet not found' },
        { status: 404 }
      );
    }
    
    // Add new event
    const newEvent = {
      type,
      timestamp: new Date(),
      source,
      confidence,
      notes: notes || `Detected by ${source}`,
      boundingBox
    };
    
    if (DEMO_MODE) {
      pallet = await demoStorage.pallets.findOneAndUpdate(
        { palletId: params.id },
        { $push: { events: newEvent } }
      );
    } else {
      pallet.events.push(newEvent);
      pallet.currentStatus = type === 'Failed' ? 'Failed' : type;
      pallet.lastSeenAt = new Date();
      pallet.currentLocation = source;
      
      // If completed, set completion time and calculate total processing time
      if (type === 'Staging') {
        pallet.completedAt = new Date();
        const startTime = pallet.events[0].timestamp;
        const endTime = newEvent.timestamp;
        pallet.totalProcessingTime = Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60)); // in minutes
      }
      
      await pallet.save();
    }
    
    return NextResponse.json(pallet);
  } catch (error) {
    console.error('Error adding event:', error);
    return NextResponse.json(
      { error: 'Failed to add event' },
      { status: 500 }
    );
  }
}
