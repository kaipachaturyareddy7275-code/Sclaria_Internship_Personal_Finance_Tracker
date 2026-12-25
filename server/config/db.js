
import mongoose from 'mongoose';
import dns from 'node:dns';

const connectDB = async () => {
  try {
    dns.setServers(['8.8.8.8', '1.1.1.1']);

    await mongoose.connect(process.env.MONGO_URI);

    console.log('MongoDB Connected Successfully!');
  } catch (error) {
    console.error('MongoDB Connection Failed:', error.message);
    throw error;
  }
};

export default connectDB;
