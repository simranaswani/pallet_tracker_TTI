import mongoose, { Document, Schema } from 'mongoose';

export interface IDoor extends Document {
  doorId: string;
  name: string;
  location: {
    x: number;
    y: number;
    zone: string; // e.g., 'Loading Bay', 'Staging Area', 'Wrapping Zone'
  };
  status: 'Active' | 'Inactive' | 'Maintenance' | 'Offline';
  type: 'Inbound' | 'Outbound' | 'Internal';
  capacity: number; // Max pallets per hour
  currentLoad: number; // Current pallets in queue
  lastActivity?: Date;
  isOccupied: boolean;
  currentPalletId?: string;
  cameraId?: string; // Associated camera for CV detection
  notes?: string;
}

const DoorSchema = new Schema<IDoor>({
  doorId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  name: {
    type: String,
    required: true,
  },
  location: {
    x: {
      type: Number,
      required: true,
    },
    y: {
      type: Number,
      required: true,
    },
    zone: {
      type: String,
      required: true,
    },
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Maintenance', 'Offline'],
    default: 'Active',
  },
  type: {
    type: String,
    enum: ['Inbound', 'Outbound', 'Internal'],
    required: true,
  },
  capacity: {
    type: Number,
    required: true,
    min: 1,
  },
  currentLoad: {
    type: Number,
    default: 0,
    min: 0,
  },
  lastActivity: {
    type: Date,
  },
  isOccupied: {
    type: Boolean,
    default: false,
  },
  currentPalletId: {
    type: String,
  },
  cameraId: {
    type: String,
  },
  notes: {
    type: String,
  },
});

// Index for efficient queries
DoorSchema.index({ doorId: 1 });
DoorSchema.index({ status: 1 });
DoorSchema.index({ type: 1 });
DoorSchema.index({ 'location.zone': 1 });

export default mongoose.models.Door || mongoose.model<IDoor>('Door', DoorSchema);

