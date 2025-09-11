import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

// Demo mode - use in-memory storage if no MongoDB URI provided
export const DEMO_MODE = !MONGODB_URI || MONGODB_URI.includes('your-username');

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (DEMO_MODE) {
    console.log('🔧 Running in DEMO mode - using in-memory storage');
    return null; // Return null for demo mode
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI!, opts).then((mongoose) => {
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

export default connectDB;
