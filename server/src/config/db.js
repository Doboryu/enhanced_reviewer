import mongoose from 'mongoose';

let listenersAttached = false;

function attachListeners() {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on('connected', () => {
    console.log('MongoDB connected');
  });
  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected');
  });
  mongoose.connection.on('error', (err) => {
    // Never log the connection string / URI.
    console.error(`MongoDB connection error: ${err.message}`);
  });
}

/**
 * Connect to MongoDB using MONGO_URI.
 * Throws a clear error if MONGO_URI is missing (does not leak any URI value).
 */
export async function connectDb(uri = process.env.MONGO_URI) {
  if (!uri) {
    throw new Error(
      'MONGO_URI is not set. Copy server/.env.example to server/.env and set MONGO_URI.'
    );
  }

  attachListeners();

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  return mongoose.connection;
}

const DB_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Map Mongoose connection.readyState to a human-readable state label.
 */
export function getDbState() {
  return DB_STATE_LABELS[mongoose.connection.readyState] ?? 'unknown';
}

/**
 * Disconnect cleanly from MongoDB if not already disconnected.
 */
export async function disconnectDb() {
  if (mongoose.connection.readyState === 0) {
    return;
  }
  await mongoose.disconnect();
}

export default connectDb;
