import mongoose from 'mongoose';
import { config } from './config';
import { seedDatabase } from './seed';

export const connectDB = async (): Promise<void> => {
  try {
    console.log('Attempting to connect to MongoDB...');
    // Attempt standard connection with 5s timeout
    await mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: 5000
    });
    console.log('MongoDB connected successfully to:', config.mongoUri);
    await seedDatabase();
  } catch (error) {
    console.error('MongoDB connection error:', error);
    console.warn('Attempting to spin up an in-memory MongoDB server as fallback...');
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
      console.log('In-memory MongoDB started and connected successfully at:', mongoUri);
      await seedDatabase();
    } catch (memError) {
      console.error('Failed to start in-memory MongoDB server:', memError);
      console.warn('Backend will continue to run, but database actions will fail until MongoDB is started.');
    }
  }
};
