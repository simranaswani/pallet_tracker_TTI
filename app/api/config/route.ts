import { NextRequest, NextResponse } from 'next/server';
import connectDB, { DEMO_MODE } from '@/lib/mongodb';
import Config from '@/models/Config';
import { demoStorage } from '@/lib/demo-storage';

export async function GET() {
  try {
    if (!DEMO_MODE) {
      await connectDB();
    }
    
    let configs;
    
    if (DEMO_MODE) {
      configs = await demoStorage.configs.find({});
    } else {
      configs = await Config.find({}).lean();
    }
    
    const configMap = configs.reduce((acc: any, config: any) => {
      acc[config.key] = config.value;
      return acc;
    }, {} as Record<string, any>);
    
    return NextResponse.json(configMap);
  } catch (error) {
    console.error('Error fetching config:', error);
    return NextResponse.json(
      { error: 'Failed to fetch config' },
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
    const { key, value, description } = body;
    
    if (!key || value === undefined) {
      return NextResponse.json(
        { error: 'Key and value are required' },
        { status: 400 }
      );
    }
    
    let config;
    
    if (DEMO_MODE) {
      config = await demoStorage.configs.findOneAndUpdate(
        { key },
        { value, description: description || '', updatedAt: new Date() }
      );
    } else {
      config = await Config.findOneAndUpdate(
        { key },
        { 
          value, 
          description: description || '', 
          updatedAt: new Date() 
        },
        { upsert: true, new: true }
      );
    }
    
    return NextResponse.json(config);
  } catch (error) {
    console.error('Error updating config:', error);
    return NextResponse.json(
      { error: 'Failed to update config' },
      { status: 500 }
    );
  }
}
