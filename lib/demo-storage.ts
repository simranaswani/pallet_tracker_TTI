// In-memory storage for demo mode
import { DEMO_MODE } from './mongodb';

export interface PalletEvent {
  type: 'Unloaded' | 'Pre-Staging' | 'Wrapping' | 'Staging' | 'Failed';
  timestamp: Date;
  source: string; // Camera source
  notes?: string;
  confidence?: number; // CV confidence score
}

export interface Pallet {
  _id: string;
  palletId: string;
  createdAt: Date;
  currentStatus: 'Unloaded' | 'Pre-Staging' | 'Wrapping' | 'Staging' | 'Completed' | 'Failed';
  events: PalletEvent[];
  completedAt?: Date;
  totalProcessingTime?: number;
  lastSeenAt?: Date; // Last time CV detected this pallet
  wrapperId?: string;
  wrapperUtilization?: {
    wrapperId: string;
    startTime: Date;
    endTime?: Date;
    duration?: number;
    efficiency?: number;
  };
}

export interface Wrapper {
  _id: string;
  wrapperId: string;
  name: string;
  status: 'Active' | 'Inactive' | 'Maintenance' | 'Offline';
  location: string;
  capacity: number;
  currentLoad: number;
  totalPalletsProcessed: number;
  totalOperatingTime: number;
  averageProcessingTime: number;
  efficiency: number;
  lastActivity: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Config {
  key: string;
  value: any;
  description?: string;
  updatedAt: Date;
}

// In-memory storage
let pallets: Pallet[] = [];
let wrappers: Wrapper[] = [];
let configs: Config[] = [
  { key: 'maxUnloadingTime', value: 30, description: 'Maximum time allowed in Unloading stage (minutes)', updatedAt: new Date() },
  { key: 'maxPreStagingTime', value: 45, description: 'Maximum time allowed in Pre-Staging stage (minutes)', updatedAt: new Date() },
  { key: 'maxWrappingTime', value: 20, description: 'Maximum time allowed in Wrapping stage (minutes)', updatedAt: new Date() },
  { key: 'maxStagingTime', value: 15, description: 'Maximum time allowed in Staging stage (minutes)', updatedAt: new Date() },
];

// Generate sample wrapper data
function generateWrapperData() {
  if (wrappers.length > 0) return; // Already generated

  const wrapperData = [
    {
      wrapperId: 'WRAPPER_001',
      name: 'High-Speed Wrapper A',
      status: 'Active',
      location: 'Wrapping Station 1',
      capacity: 15,
      currentLoad: 3,
      totalPalletsProcessed: 1250,
      totalOperatingTime: 4800, // 80 hours
      averageProcessingTime: 4.2,
      efficiency: 92,
      lastActivity: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
    },
    {
      wrapperId: 'WRAPPER_002',
      name: 'Standard Wrapper B',
      status: 'Active',
      location: 'Wrapping Station 2',
      capacity: 12,
      currentLoad: 8,
      totalPalletsProcessed: 980,
      totalOperatingTime: 4200, // 70 hours
      averageProcessingTime: 5.1,
      efficiency: 85,
      lastActivity: new Date(Date.now() - 2 * 60 * 1000), // 2 minutes ago
    },
    {
      wrapperId: 'WRAPPER_003',
      name: 'Heavy-Duty Wrapper C',
      status: 'Maintenance',
      location: 'Wrapping Station 3',
      capacity: 8,
      currentLoad: 0,
      totalPalletsProcessed: 750,
      totalOperatingTime: 3600, // 60 hours
      averageProcessingTime: 6.8,
      efficiency: 78,
      lastActivity: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    },
    {
      wrapperId: 'WRAPPER_004',
      name: 'Compact Wrapper D',
      status: 'Active',
      location: 'Wrapping Station 4',
      capacity: 10,
      currentLoad: 2,
      totalPalletsProcessed: 650,
      totalOperatingTime: 3000, // 50 hours
      averageProcessingTime: 4.8,
      efficiency: 88,
      lastActivity: new Date(Date.now() - 1 * 60 * 1000), // 1 minute ago
    },
    {
      wrapperId: 'WRAPPER_005',
      name: 'Backup Wrapper E',
      status: 'Inactive',
      location: 'Wrapping Station 5',
      capacity: 12,
      currentLoad: 0,
      totalPalletsProcessed: 420,
      totalOperatingTime: 1800, // 30 hours
      averageProcessingTime: 5.5,
      efficiency: 82,
      lastActivity: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    },
  ];

  wrappers = wrapperData.map((wrapper, index) => ({
    _id: `demo_wrapper_${index + 1}`,
    ...wrapper,
    createdAt: new Date(Date.now() - (30 - index * 5) * 24 * 60 * 60 * 1000), // Different creation dates
    updatedAt: new Date(),
  }));
}

// Generate sample data for demo
function generateSampleData() {
  if (pallets.length > 0) return; // Already generated

  generateWrapperData();

  const cameras = ['camera_1', 'camera_2', 'camera_3', 'camera_4'];
  const now = new Date();

  // Generate current active pallets
  for (let i = 1; i <= 8; i++) {
    const palletId = `PALLET${String(i).padStart(3, '0')}`;
    const createdAt = new Date(now.getTime() - Math.random() * 4 * 60 * 60 * 1000); // Last 4 hours
    const stages = ['Unloaded', 'Pre-Staging', 'Wrapping', 'Staging'];
    const currentStage = stages[Math.floor(Math.random() * stages.length)];
    const stageIndex = stages.indexOf(currentStage);
    
    const events: PalletEvent[] = [];
    let eventTime = new Date(createdAt);
    
    // Generate events up to current stage
    for (let j = 0; j <= stageIndex; j++) {
      eventTime = new Date(eventTime.getTime() + Math.random() * 30 * 60 * 1000); // 0-30 min between stages
      events.push({
        type: stages[j] as any,
        timestamp: eventTime,
        source: cameras[j % cameras.length],
        confidence: 0.85 + Math.random() * 0.15, // 85-100% confidence
        notes: `Detected by ${cameras[j % cameras.length]}`
      });
    }
    
    pallets.push({
      _id: `demo_${i}`,
      palletId,
      createdAt,
      currentStatus: currentStage as any,
      events,
      lastSeenAt: new Date(eventTime.getTime() + Math.random() * 10 * 60 * 1000),
      totalProcessingTime: currentStage === 'Staging' ? Math.floor((eventTime.getTime() - createdAt.getTime()) / (1000 * 60)) : undefined
    });
  }

  // Generate some completed pallets for historical data
  for (let i = 9; i <= 15; i++) {
    const palletId = `PALLET${String(i).padStart(3, '0')}`;
    const createdAt = new Date(now.getTime() - (i - 8) * 24 * 60 * 60 * 1000); // Past days
    const processingTime = 60 + Math.random() * 120; // 60-180 minutes
    const completedAt = new Date(createdAt.getTime() + processingTime * 60 * 1000);
    
    const events: PalletEvent[] = [];
    let eventTime = new Date(createdAt);
    const stages = ['Unloaded', 'Pre-Staging', 'Wrapping', 'Staging'];
    
    for (let j = 0; j < stages.length; j++) {
      eventTime = new Date(eventTime.getTime() + (processingTime / stages.length) * 60 * 1000);
      events.push({
        type: stages[j] as any,
        timestamp: eventTime,
        source: cameras[j % cameras.length],
        confidence: 0.85 + Math.random() * 0.15,
        notes: `Detected by ${cameras[j % cameras.length]}`
      });
    }
    
    pallets.push({
      _id: `demo_${i}`,
      palletId,
      createdAt,
      currentStatus: 'Completed',
      events,
      completedAt,
      totalProcessingTime: Math.floor(processingTime),
      lastSeenAt: completedAt
    });
  }
}

// Initialize sample data
if (DEMO_MODE) {
  generateSampleData();
}

export const demoStorage = {
  pallets: {
    async find(filter: any = {}, options: any = {}) {
      if (!DEMO_MODE) return [];
      
      let filteredPallets = [...pallets];
      
      if (filter.palletId) {
        filteredPallets = filteredPallets.filter(p => p.palletId === filter.palletId);
      }
      if (filter.currentStatus) {
        filteredPallets = filteredPallets.filter(p => p.currentStatus === filter.currentStatus);
      }
      
      // Sort by createdAt desc
      filteredPallets.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      
      // Pagination
      if (options.skip || options.limit) {
        const skip = options.skip || 0;
        const limit = options.limit || 10;
        filteredPallets = filteredPallets.slice(skip, skip + limit);
      }
      
      return filteredPallets;
    },
    
    async findOne(filter: any) {
      if (!DEMO_MODE) return null;
      return pallets.find(p => p.palletId === filter.palletId) || null;
    },
    
    async create(data: any) {
      if (!DEMO_MODE) return null;
      
      const pallet: Pallet = {
        _id: `demo_${Date.now()}`,
        palletId: data.palletId,
        createdAt: new Date(),
        currentStatus: 'Unloaded',
        events: [{
          type: 'Unloaded',
          timestamp: new Date(),
          source: 'camera_1',
          confidence: 0.95,
          notes: 'Initial detection by camera_1'
        }],
        lastSeenAt: new Date()
      };
      
      pallets.push(pallet);
      return pallet;
    },
    
    async findOneAndUpdate(filter: any, update: any, options: any = {}) {
      if (!DEMO_MODE) return null;
      
      const index = pallets.findIndex(p => p.palletId === filter.palletId);
      if (index === -1) return null;
      
      const pallet = pallets[index];
      
      if (update.$push) {
        // Adding event
        const newEvent = update.$push.events;
        pallet.events.push(newEvent);
        pallet.currentStatus = newEvent.type === 'Failed' ? 'Failed' : newEvent.type;
        pallet.lastSeenAt = new Date();
        
        if (newEvent.type === 'Staging') {
          pallet.completedAt = new Date();
          const startTime = pallet.events[0].timestamp;
          const endTime = newEvent.timestamp;
          pallet.totalProcessingTime = Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60));
        }
      } else {
        // Direct update
        Object.assign(pallet, update);
      }
      
      pallets[index] = pallet;
      return pallet;
    },
    
    async countDocuments(filter: any = {}) {
      if (!DEMO_MODE) return 0;
      
      let filteredPallets = [...pallets];
      if (filter.currentStatus) {
        filteredPallets = filteredPallets.filter(p => p.currentStatus === filter.currentStatus);
      }
      
      return filteredPallets.length;
    }
  },
  
  configs: {
    async find(filter: any = {}) {
      if (!DEMO_MODE) return [];
      return configs;
    },
    
    async findOneAndUpdate(filter: any, update: any, options: any = {}) {
      if (!DEMO_MODE) return null;
      
      const index = configs.findIndex(c => c.key === filter.key);
      const config = {
        key: filter.key,
        value: update.value,
        description: update.description || '',
        updatedAt: new Date()
      };
      
      if (index === -1) {
        configs.push(config);
      } else {
        configs[index] = config;
      }
      
      return config;
    }
  },
  
  wrappers: {
    async find(filter: any = {}) {
      if (!DEMO_MODE) return [];
      
      let filteredWrappers = [...wrappers];
      
      if (filter.status) {
        filteredWrappers = filteredWrappers.filter(w => w.status === filter.status);
      }
      if (filter.wrapperId) {
        filteredWrappers = filteredWrappers.filter(w => w.wrapperId === filter.wrapperId);
      }
      
      return filteredWrappers;
    },
    
    async findOne(filter: any) {
      if (!DEMO_MODE) return null;
      return wrappers.find(w => w.wrapperId === filter.wrapperId) || null;
    },
    
    async create(data: any) {
      if (!DEMO_MODE) return null;
      
      const wrapper: Wrapper = {
        _id: `demo_wrapper_${Date.now()}`,
        wrapperId: data.wrapperId,
        name: data.name || `Wrapper ${data.wrapperId}`,
        status: data.status || 'Active',
        location: data.location || 'Unknown',
        capacity: data.capacity || 10,
        currentLoad: 0,
        totalPalletsProcessed: 0,
        totalOperatingTime: 0,
        averageProcessingTime: 0,
        efficiency: 0,
        lastActivity: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      wrappers.push(wrapper);
      return wrapper;
    },
    
    async findOneAndUpdate(filter: any, update: any, options: any = {}) {
      if (!DEMO_MODE) return null;
      
      const index = wrappers.findIndex(w => w.wrapperId === filter.wrapperId);
      if (index === -1) return null;
      
      const wrapper = wrappers[index];
      Object.assign(wrapper, update);
      wrapper.updatedAt = new Date();
      
      wrappers[index] = wrapper;
      return wrapper;
    },
    
    async countDocuments(filter: any = {}) {
      if (!DEMO_MODE) return 0;
      
      let filteredWrappers = [...wrappers];
      if (filter.status) {
        filteredWrappers = filteredWrappers.filter(w => w.status === filter.status);
      }
      
      return filteredWrappers.length;
    }
  }
};
