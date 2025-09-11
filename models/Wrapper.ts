import mongoose, { Document, Schema } from 'mongoose';

export interface IWrapper extends Document {
  wrapperId: string;
  name: string;
  status: 'Active' | 'Inactive' | 'Maintenance' | 'Offline';
  location: string;
  capacity: number; // Max pallets per hour
  currentLoad: number; // Current pallets being processed
  totalPalletsProcessed: number;
  totalOperatingTime: number; // in minutes
  averageProcessingTime: number; // in minutes per pallet
  efficiency: number; // percentage
  lastActivity: Date;
  createdAt: Date;
  updatedAt: Date;
}

const WrapperSchema = new Schema<IWrapper>({
  wrapperId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  name: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Maintenance', 'Offline'],
    default: 'Active',
  },
  location: {
    type: String,
    required: true,
  },
  capacity: {
    type: Number,
    required: true,
    default: 10, // 10 pallets per hour
  },
  currentLoad: {
    type: Number,
    default: 0,
  },
  totalPalletsProcessed: {
    type: Number,
    default: 0,
  },
  totalOperatingTime: {
    type: Number,
    default: 0, // in minutes
  },
  averageProcessingTime: {
    type: Number,
    default: 0, // in minutes per pallet
  },
  efficiency: {
    type: Number,
    default: 0, // percentage
  },
  lastActivity: {
    type: Date,
    default: Date.now,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Index for efficient queries
WrapperSchema.index({ wrapperId: 1 });
WrapperSchema.index({ status: 1 });
WrapperSchema.index({ location: 1 });

// Update the updatedAt field before saving
WrapperSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

export default mongoose.models.Wrapper || mongoose.model<IWrapper>('Wrapper', WrapperSchema);
