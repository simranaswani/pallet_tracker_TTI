import { NextRequest, NextResponse } from 'next/server';
import connectDB, { DEMO_MODE } from '@/lib/mongodb';
import Pallet from '@/models/Pallet';
import Config from '@/models/Config';
import { demoStorage } from '@/lib/demo-storage';

export async function GET(request: NextRequest) {
  try {
    if (!DEMO_MODE) {
      await connectDB();
    }
    
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    
    // Get all pallets
    let allPallets, configs;
    
    if (DEMO_MODE) {
      allPallets = await demoStorage.pallets.find({});
      configs = await demoStorage.configs.find({});
    } else {
      allPallets = await Pallet.find({}).lean();
      configs = await Config.find({}).lean();
    }
    
    // Get configuration for thresholds
    const configMap = configs.reduce((acc: any, config: any) => {
      acc[config.key] = config.value;
      return acc;
    }, {} as Record<string, any>);
    
    const thresholds = {
      maxUnloadingTime: configMap.maxUnloadingTime || 30, // minutes
      maxPreStagingTime: configMap.maxPreStagingTime || 45,
      maxWrappingTime: configMap.maxWrappingTime || 20,
      maxStagingTime: configMap.maxStagingTime || 15,
    };
    
    // Calculate KPIs
    const kpis = calculateKPIs(allPallets, today, yesterday, thresholds);
    
    return NextResponse.json(kpis);
  } catch (error) {
    console.error('Error calculating KPIs:', error);
    return NextResponse.json(
      { error: 'Failed to calculate KPIs' },
      { status: 500 }
    );
  }
}

function calculateKPIs(pallets: any[], today: Date, yesterday: Date, thresholds: any) {
  const completedPallets = pallets.filter(p => p.currentStatus === 'Completed' || p.currentStatus === 'Staging');
  const todayPallets = pallets.filter(p => p.createdAt >= today);
  const yesterdayPallets = pallets.filter(p => p.createdAt >= yesterday && p.createdAt < today);
  
  // Average time per stage
  const stageTimes = {
    unloading: [],
    preStaging: [],
    wrapping: [],
    staging: [],
  };
  
  // Current pending pallets per stage
  const pendingPallets = {
    Unloaded: pallets.filter(p => p.currentStatus === 'Unloaded').length,
    'Pre-Staging': pallets.filter(p => p.currentStatus === 'Pre-Staging').length,
    Wrapping: pallets.filter(p => p.currentStatus === 'Wrapping').length,
    Staging: pallets.filter(p => p.currentStatus === 'Staging').length,
  };
  
  // Bottlenecks (pallets stuck longer than threshold)
  const bottlenecks = {
    unloading: [],
    preStaging: [],
    wrapping: [],
    staging: [],
  };
  
  // Process each pallet to calculate metrics
  pallets.forEach(pallet => {
    const events = pallet.events.sort((a: any, b: any) => a.timestamp - b.timestamp);
    
    // Calculate stage times
    for (let i = 0; i < events.length - 1; i++) {
      const currentEvent = events[i];
      const nextEvent = events[i + 1];
      const timeDiff = (nextEvent.timestamp.getTime() - currentEvent.timestamp.getTime()) / (1000 * 60); // minutes
      
      switch (currentEvent.type) {
        case 'Unloaded':
          stageTimes.unloading.push(timeDiff);
          if (pallet.currentStatus === 'Unloaded' && timeDiff > thresholds.maxUnloadingTime) {
            bottlenecks.unloading.push({ palletId: pallet.palletId, timeStuck: timeDiff });
          }
          break;
        case 'Pre-Staging':
          stageTimes.preStaging.push(timeDiff);
          if (pallet.currentStatus === 'Pre-Staging' && timeDiff > thresholds.maxPreStagingTime) {
            bottlenecks.preStaging.push({ palletId: pallet.palletId, timeStuck: timeDiff });
          }
          break;
        case 'Wrapping':
          stageTimes.wrapping.push(timeDiff);
          if (pallet.currentStatus === 'Wrapping' && timeDiff > thresholds.maxWrappingTime) {
            bottlenecks.wrapping.push({ palletId: pallet.palletId, timeStuck: timeDiff });
          }
          break;
        case 'Staging':
          stageTimes.staging.push(timeDiff);
          if (pallet.currentStatus === 'Staging' && timeDiff > thresholds.maxStagingTime) {
            bottlenecks.staging.push({ palletId: pallet.palletId, timeStuck: timeDiff });
          }
          break;
      }
    }
  });
  
  // Calculate averages
  const averageTimes = {
    unloading: stageTimes.unloading.length > 0 ? 
      Math.round(stageTimes.unloading.reduce((a, b) => a + b, 0) / stageTimes.unloading.length) : 0,
    preStaging: stageTimes.preStaging.length > 0 ? 
      Math.round(stageTimes.preStaging.reduce((a, b) => a + b, 0) / stageTimes.preStaging.length) : 0,
    wrapping: stageTimes.wrapping.length > 0 ? 
      Math.round(stageTimes.wrapping.reduce((a, b) => a + b, 0) / stageTimes.wrapping.length) : 0,
    staging: stageTimes.staging.length > 0 ? 
      Math.round(stageTimes.staging.reduce((a, b) => a + b, 0) / stageTimes.staging.length) : 0,
  };
  
  // Total processing time (Unloading → Staging)
  const totalProcessingTimes = completedPallets
    .filter(p => p.totalProcessingTime)
    .map(p => p.totalProcessingTime);
  
  const averageTotalProcessingTime = totalProcessingTimes.length > 0 ?
    Math.round(totalProcessingTimes.reduce((a, b) => a + b, 0) / totalProcessingTimes.length) : 0;
  
  // Pallets processed per day
  const palletsProcessedToday = todayPallets.filter(p => p.currentStatus === 'Completed' || p.currentStatus === 'Staging').length;
  const palletsProcessedYesterday = yesterdayPallets.filter(p => p.currentStatus === 'Completed' || p.currentStatus === 'Staging').length;
  
  // Stage transition success rate
  const totalTransitions = pallets.length;
  const successfulTransitions = pallets.filter(p => p.currentStatus === 'Completed' || p.currentStatus === 'Staging').length;
  const transitionSuccessRate = totalTransitions > 0 ? Math.round((successfulTransitions / totalTransitions) * 100) : 0;
  
  // Failed event count
  const failedEvents = pallets.reduce((count, pallet) => {
    return count + pallet.events.filter((e: any) => e.type === 'Failed').length;
  }, 0);
  
  // Historical performance trends (last 7 days)
  const trends = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
    const nextDate = new Date(date.getTime() + 24 * 60 * 60 * 1000);
    const dayPallets = pallets.filter(p => p.createdAt >= date && p.createdAt < nextDate);
    const completedDayPallets = dayPallets.filter(p => p.currentStatus === 'Completed' || p.currentStatus === 'Staging');
    
    trends.push({
      date: date.toISOString().split('T')[0],
      palletsProcessed: completedDayPallets.length,
      averageProcessingTime: completedDayPallets.length > 0 ? 
        Math.round(completedDayPallets.reduce((sum, p) => sum + (p.totalProcessingTime || 0), 0) / completedDayPallets.length) : 0,
    });
  }
  
  return {
    averageTimes,
    totalProcessingTime: averageTotalProcessingTime,
    palletsProcessedToday,
    palletsProcessedYesterday,
    pendingPallets,
    bottlenecks,
    transitionSuccessRate,
    failedEvents,
    trends,
    thresholds,
  };
}
