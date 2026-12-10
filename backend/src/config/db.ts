import mongoose from 'mongoose';
import { env } from './env';

let memoryServer: any = null;

export async function connectDatabase(options?: { inMemory?: boolean }): Promise<void> {
  mongoose.set('strictQuery', true);

  if (options?.inMemory || env.useInMemoryDb || process.env.USE_IN_MEMORY_DB === 'true') {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const uri = memoryServer.getUri();
    await mongoose.connect(uri);
    console.log('[DB] Connected to MongoMemoryServer:', uri);
    return;
  }

  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('[DB] Connected to MongoDB:', env.mongodbUri);
  } catch (err) {
    console.error('[DB] Failed to connect to MongoDB:', (err as Error).message);
    throw err;
  }
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
