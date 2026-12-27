import mongoose from 'mongoose';

function formatSafeMongoTarget(uri: string): string {
  try {
    const parsed = new URL(uri);
    return `${parsed.host}${parsed.pathname || ''}`;
  } catch {
    return 'configured MongoDB instance';
  }
}

export async function connectMongoDB(): Promise<void> {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/skillbridge';

  try {
    await mongoose.connect(mongoUri);
    console.log('✅ MongoDB connected successfully to', formatSafeMongoTarget(mongoUri));
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    process.exit(1);
  }

  mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected. Reconnecting...');
  });
}

export default mongoose;
