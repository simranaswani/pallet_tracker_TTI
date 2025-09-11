import { NextRequest, NextResponse } from 'next/server';
import connectDB, { DEMO_MODE } from '@/lib/mongodb';
import Pallet from '@/models/Pallet';
import { demoStorage } from '@/lib/demo-storage';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    if (!DEMO_MODE) {
      await connectDB();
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
    
    return NextResponse.json(pallet);
  } catch (error) {
    console.error('Error fetching pallet:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pallet' },
      { status: 500 }
    );
  }
}
