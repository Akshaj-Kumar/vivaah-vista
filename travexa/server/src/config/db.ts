import mongoose from 'mongoose';

let memoryServer: { getUri: () => string; stop: () => Promise<boolean | void> } | null = null;
let usingMemoryDB = false;

export const isUsingMemoryDB = (): boolean => usingMemoryDB;

export const connectDB = async (): Promise<typeof mongoose> => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/travexa';

  try {
    const conn = await mongoose.connect(uri, {
      dbName: 'travexa',
      serverSelectionTimeoutMS: process.env.NODE_ENV === 'production' ? 8000 : 3000,
    });
    usingMemoryDB = false;
    console.log(`[DB] Connected to MongoDB: ${conn.connection.host} (${conn.connection.name})`);
    return conn;
  } catch (err) {
    const allowMemory =
      process.env.NODE_ENV !== 'production' &&
      (process.env.ENABLE_MEMORY_DB === 'true' || !process.env.MONGODB_URI?.includes('mongodb+srv'));

    if (!allowMemory) {
      throw err;
    }

    console.warn(`[DB] Primary MongoDB unavailable (${(err as Error).message}). Starting local mongodb-memory-server for development...`);
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const instance = await MongoMemoryServer.create({
      instance: { dbName: 'travexa' },
    });
    memoryServer = instance;
    const memUri = instance.getUri();
    const conn = await mongoose.connect(memUri);
    usingMemoryDB = true;
    console.log(`[DB] Connected to in-memory MongoDB (${memUri})`);
    return conn;
  }
};

export const disconnectDB = async (): Promise<void> => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};
