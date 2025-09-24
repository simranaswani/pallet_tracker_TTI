import mongoose, { Document, Schema } from 'mongoose';

export interface PalletEvent {
  type: 'Unloaded' | 'Pre-Staging' | 'Wrapping' | 'Staging' | 'Failed';
  timestamp: Date;
  source: string; // Camera source (e.g., 'camera_1', 'camera_2')
  doorId?: string; // Door where the event occurred
  doorName?: string; // Door name for display
  notes?: string;
  confidence?: number; // CV confidence score (0-1)
  boundingBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  }; // CV bounding box coordinates
}

export interface IPallet extends Document {
  palletId: string;
  createdAt: Date;
  currentStatus: 'Unloaded' | 'Pre-Staging' | 'Wrapping' | 'Staging' | 'Completed' | 'Failed';
  events: PalletEvent[];
  completedAt?: Date;
  totalProcessingTime?: number; // in minutes
  lastSeenAt?: Date; // Last time CV detected this pallet
  currentLocation?: string; // Current camera/location
  isActive?: boolean; // Whether pallet is currently being tracked
  wrapperId?: string; // ID of the wrapper assigned to this pallet
  wrapperUtilization?: {
    wrapperId: string;
    startTime: Date;
    endTime?: Date;
    duration?: number; // in minutes
    efficiency?: number; // percentage
  };
}

const PalletEventSchema = new Schema<PalletEvent>({
  type: {
    type: String,
    enum: ['Unloaded', 'Pre-Staging', 'Wrapping', 'Staging', 'Failed'],
    required: true,
  },
  timestamp: {
    type: Date,
    required: true,
  },
  source: {
    type: String,
    required: true,
  },
  doorId: {
    type: String,
  },
  doorName: {
    type: String,
  },
  notes: {
    type: String,
    default: '',
  },
  confidence: {
    type: Number,
    min: 0,
    max: 1,
  },
  boundingBox: {
    x: Number,
    y: Number,
    width: Number,
    height: Number,
  },
});

const PalletSchema = new Schema<IPallet>({
  palletId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  currentStatus: {
    type: String,
    enum: ['Unloaded', 'Pre-Staging', 'Wrapping', 'Staging', 'Completed', 'Failed'],
    default: 'Unloaded',
  },
  events: [PalletEventSchema],
  completedAt: {
    type: Date,
  },
  totalProcessingTime: {
    type: Number,
  },
  lastSeenAt: {
    type: Date,
  },
  currentLocation: {
    type: String,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  wrapperId: {
    type: String,
  },
  wrapperUtilization: {
    wrapperId: String,
    startTime: Date,
    endTime: Date,
    duration: Number,
    efficiency: Number,
  },
});

// Index for efficient queries
PalletSchema.index({ palletId: 1 });
PalletSchema.index({ currentStatus: 1 });
PalletSchema.index({ createdAt: -1 });

export default mongoose.models.Pallet || mongoose.model<IPallet>('Pallet', PalletSchema);
