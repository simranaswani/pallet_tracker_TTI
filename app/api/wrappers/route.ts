import { NextRequest, NextResponse } from 'next/server';
import connectDB, { DEMO_MODE } from '@/lib/mongodb';
import Wrapper from '@/models/Wrapper';
import { demoStorage } from '@/lib/demo-storage';

export async function GET(request: NextRequest) {
  try {
    if (!DEMO_MODE) {
      await connectDB();
    }
    
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    
    const filter: any = {};
    if (status) {
      filter.status = status;
    }
    
    let wrappers;
    
    if (DEMO_MODE) {
      wrappers = await demoStorage.wrappers.find(filter);
    } else {
      wrappers = await Wrapper.find(filter).lean();
    }
    
    return NextResponse.json(wrappers);
  } catch (error) {
    console.error('Error fetching wrappers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch wrappers' },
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
    const { wrapperId, name, location, capacity, status = 'Active' } = body;
    
    if (!wrapperId) {
      return NextResponse.json(
        { error: 'Wrapper ID is required' },
        { status: 400 }
      );
    }
    
    let existingWrapper, wrapper;
    
    if (DEMO_MODE) {
      existingWrapper = await demoStorage.wrappers.findOne({ wrapperId });
      if (existingWrapper) {
        return NextResponse.json(
          { error: 'Wrapper with this ID already exists' },
          { status: 409 }
        );
      }
      
      wrapper = await demoStorage.wrappers.create({
        wrapperId,
        name,
        location,
        capacity,
        status,
      });
    } else {
      existingWrapper = await Wrapper.findOne({ wrapperId });
      if (existingWrapper) {
        return NextResponse.json(
          { error: 'Wrapper with this ID already exists' },
          { status: 409 }
        );
      }
      
      wrapper = new Wrapper({
        wrapperId,
        name,
        location,
        capacity,
        status,
      });
      
      await wrapper.save();
    }
    
    return NextResponse.json(wrapper, { status: 201 });
  } catch (error) {
    console.error('Error creating wrapper:', error);
    return NextResponse.json(
      { error: 'Failed to create wrapper' },
      { status: 500 }
    );
  }
}
